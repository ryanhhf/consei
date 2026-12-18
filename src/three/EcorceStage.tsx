"use client";

import React, { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import { FRAGRANCES } from "@/data/fragrances";
import { useEcorceStore } from "@/store/useEcorceStore";
import { sharedClock } from "@/lib/clock";
import { BottleMesh } from "./BottleMesh";
import { bottleRegistry } from "./bottleRegistry";
import { MistParticles } from "./MistParticles";

interface EcorceStageProps {
  introSpraying: boolean;
  introProgressRef: React.MutableRefObject<number>;
  pointerNdc: React.MutableRefObject<{ x: number; y: number }>;
  carouselTargetRef: React.MutableRefObject<number>;
}

function wrapDelta(diff: number, count: number): number {
  let d = ((diff % count) + count) % count;
  if (d > count / 2) d -= count;
  return d;
}

function getCarouselPose(d: number, viewportW: number, viewportH: number) {
  const spacing = Math.max(2.05, viewportW * 0.31);
  const rise = Math.max(0.55, viewportH * 0.145);
  const x = d * spacing;
  const y = 0.04 + d * rise - 0.1 * d * d;
  const z = -Math.abs(d) * 0.85;
  const absD = Math.abs(d);
  const scale =
    Math.max(0.6, 1.05 - absD * 0.14) *
    Math.min(1.06, Math.max(0.74, viewportW / 10.2));
  const rotY = -d * 0.24;
  const rotZ = -d * 0.045;
  return { x, y, z, scale, rotY, rotZ };
}

const StageContent: React.FC<EcorceStageProps> = ({
  introSpraying,
  introProgressRef,
  pointerNdc,
  carouselTargetRef,
}) => {
  const { camera, size, gl, scene } = useThree();
  const introDone = useEcorceStore((s) => s.introDone);
  const view = useEcorceStore((s) => s.view);
  const selectedIndex = useEcorceStore((s) => s.selectedIndex);
  const isTransitioning = useEcorceStore((s) => s.isTransitioning);
  const setIsTransitioning = useEcorceStore((s) => s.setIsTransitioning);
  const setCarouselOffset = useEcorceStore((s) => s.setCarouselOffset);

  const isMobile = size.width < 768;

  const compiledRef = useRef(false);
  useEffect(() => {
    if (compiledRef.current) return;
    compiledRef.current = true;
    try {
      gl.compile(scene, camera);
    } catch {
      // ignore if context not ready
    }
  }, [gl, scene, camera]);

  const clockTimeRef = useRef(0);
  useEffect(() => {
    const unsub = sharedClock.subscribeRender((t) => {
      clockTimeRef.current = t;
    });
    return unsub;
  }, []);

  const bottleRefs = useRef<(THREE.Group | null)[]>([]);
  const productBottleRef = useRef<THREE.Group>(null);
  const nozzleOrigin = useMemo(() => new THREE.Vector3(0, 0.85, 0), []);

  const smoothOffsetRef = useRef(selectedIndex);
  const smoothPtrRef = useRef({ x: 0, y: 0 });
  const lastReportedIdx = useRef(selectedIndex);

  const handoffStartRef = useRef<{
    pos: THREE.Vector3;
    rot: THREE.Euler;
    scale: number;
    t: number;
    active: boolean;
  }>({
    pos: new THREE.Vector3(0, 0.04, 0),
    rot: new THREE.Euler(0, 0, 0),
    scale: 1,
    t: 1,
    active: false,
  });

  const prevViewRef = useRef(view);
  const fallAwayRef = useRef(0);

  useEffect(() => {
    if (prevViewRef.current !== view) {
      if (view === "product") {
        const selGroup = bottleRefs.current[selectedIndex];
        if (selGroup) {
          handoffStartRef.current = {
            pos: selGroup.position.clone(),
            rot: selGroup.rotation.clone(),
            scale: selGroup.scale.x,
            t: 0,
            active: true,
          };
          fallAwayRef.current = 0;
        }
      } else {
        handoffStartRef.current.active = false;
        fallAwayRef.current = 0;
      }
      prevViewRef.current = view;
    }
  }, [view, selectedIndex]);

  const tmpVec = useMemo(() => new THREE.Vector3(), []);
  const tmpTargetPos = useMemo(() => new THREE.Vector3(), []);
  const tmpTargetRot = useMemo(() => new THREE.Euler(), []);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const time = clockTimeRef.current || state.clock.elapsedTime;
    const persp = camera as THREE.PerspectiveCamera;
    const dist = persp.position.z;
    const vH = 2 * Math.tan(THREE.MathUtils.degToRad(persp.fov * 0.5)) * dist;
    const vW = vH * (size.width / Math.max(1, size.height));

    // Smooth pointer globally for velvety tilt
    smoothPtrRef.current.x = THREE.MathUtils.damp(
      smoothPtrRef.current.x,
      pointerNdc.current.x,
      6.5,
      dt
    );
    smoothPtrRef.current.y = THREE.MathUtils.damp(
      smoothPtrRef.current.y,
      pointerNdc.current.y,
      6.5,
      dt
    );

    if (!introDone) {
      const p = introProgressRef.current;
      const ease = p * p * (3 - 2 * p);
      const centerPose = getCarouselPose(0, vW, vH);

      for (let i = 0; i < FRAGRANCES.length; i++) {
        const bGrp = bottleRefs.current[i];
        if (!bGrp) continue;
        if (i === selectedIndex) {
          bGrp.position.set(centerPose.x, centerPose.y, centerPose.z);
          bGrp.rotation.set(0, centerPose.rotY, centerPose.rotZ);
          bGrp.scale.setScalar(centerPose.scale);
          bGrp.visible = false;
          continue;
        }
        const d = wrapDelta(i - selectedIndex, FRAGRANCES.length);
        const pose = getCarouselPose(d, vW, vH);
        bGrp.position.set(pose.x, pose.y - (1 - ease) * 0.6, pose.z);
        bGrp.rotation.set(0, pose.rotY, pose.rotZ);
        bGrp.scale.setScalar(pose.scale * (0.65 + 0.35 * ease));
        bGrp.visible = ease > 0.15 && Math.abs(d) < 3.4;
      }

      const grp = productBottleRef.current;
      if (grp) {
        const preX = smoothPtrRef.current.x * vW * 0.22;
        const preY = smoothPtrRef.current.y * vH * 0.16 + 0.15;
        const targetX = THREE.MathUtils.lerp(preX, centerPose.x, ease);
        const targetY = THREE.MathUtils.lerp(preY, centerPose.y, ease);
        const targetZ = THREE.MathUtils.lerp(0.65, centerPose.z, ease);

        grp.position.x = THREE.MathUtils.damp(grp.position.x, targetX, 8, dt);
        grp.position.y = THREE.MathUtils.damp(grp.position.y, targetY, 8, dt);
        grp.position.z = THREE.MathUtils.damp(grp.position.z, targetZ, 8, dt);
        grp.rotation.y = THREE.MathUtils.damp(
          grp.rotation.y,
          smoothPtrRef.current.x * (0.42 - ease * 0.28) +
            Math.sin(time * 0.75) * 0.07,
          7,
          dt
        );
        grp.rotation.x = THREE.MathUtils.damp(
          grp.rotation.x,
          (introSpraying ? -0.09 : 0) * (1 - ease) -
            smoothPtrRef.current.y * 0.15,
          7,
          dt
        );
        const preScale = introSpraying ? 1.24 : 1.16;
        const targetScale = THREE.MathUtils.lerp(preScale, centerPose.scale, ease);
        grp.scale.setScalar(THREE.MathUtils.damp(grp.scale.x, targetScale, 8, dt));

        nozzleOrigin.set(
          grp.position.x,
          grp.position.y + 0.78 * grp.scale.x,
          grp.position.z + 0.15
        );
      }
      return;
    }

    if (view === "home") {
      smoothOffsetRef.current = THREE.MathUtils.damp(
        smoothOffsetRef.current,
        carouselTargetRef.current,
        7.2,
        dt
      );

      const nearest =
        ((Math.round(smoothOffsetRef.current) % FRAGRANCES.length) +
          FRAGRANCES.length) %
        FRAGRANCES.length;
      if (nearest !== lastReportedIdx.current) {
        lastReportedIdx.current = nearest;
        setCarouselOffset(smoothOffsetRef.current);
      }

      for (let i = 0; i < FRAGRANCES.length; i++) {
        const grp = bottleRefs.current[i];
        if (!grp) continue;
        const d = wrapDelta(i - smoothOffsetRef.current, FRAGRANCES.length);
        const pose = getCarouselPose(d, vW, vH);
        const isCenter = Math.abs(d) < 0.5;
        const hoverFloat = Math.sin(time * 1.2 + i) * 0.028;
        const ptrTiltX = isCenter ? -smoothPtrRef.current.y * 0.07 : 0;
        const ptrTiltY = isCenter ? smoothPtrRef.current.x * 0.14 : 0;

        grp.position.set(pose.x, pose.y + hoverFloat, pose.z);
        grp.rotation.set(ptrTiltX, pose.rotY + ptrTiltY, pose.rotZ);
        grp.scale.setScalar(pose.scale);
        grp.visible = Math.abs(d) < 3.4;
      }
      return;
    }

    if (isTransitioning) {
      fallAwayRef.current = Math.min(1, fallAwayRef.current + dt * 1.9);
      for (let i = 0; i < FRAGRANCES.length; i++) {
        const grp = bottleRefs.current[i];
        if (!grp) continue;
        if (i === selectedIndex) {
          grp.visible = false;
        } else {
          grp.position.y -= dt * 4.8;
          grp.scale.multiplyScalar(0.955);
          if (fallAwayRef.current >= 0.99) {
            grp.visible = false;
          }
        }
      }
    }

    const activeSlot = bottleRegistry.getActiveSlot();
    const grp = productBottleRef.current;
    if (!grp) return;

    if (activeSlot) {
      const rect = activeSlot.element.getBoundingClientRect();
      const centerX = rect.left + rect.width * 0.5;
      const centerY = rect.top + rect.height * 0.5;

      const ndcX = (centerX / size.width) * 2 - 1;
      const ndcY = -(centerY / size.height) * 2 + 1;

      const slotPose = activeSlot.getPose(activeSlot.progress, time);

      tmpTargetPos.set(
        ndcX * (vW * 0.5),
        ndcY * (vH * 0.5) + (slotPose.yOffset ?? 0),
        0.2
      );

      const targetScale =
        ((rect.height / size.height) * vH) / 2.22 * (slotPose.scaleMult ?? 1);

      tmpTargetRot.set(
        slotPose.rotX - smoothPtrRef.current.y * 0.035,
        slotPose.rotY + smoothPtrRef.current.x * 0.085,
        slotPose.rotZ
      );

      if (handoffStartRef.current.active) {
        handoffStartRef.current.t = Math.min(
          1,
          handoffStartRef.current.t + dt * 1.35
        );
        const t = handoffStartRef.current.t;
        const ease = 1 - Math.pow(1 - t, 3.2);
        tmpVec.lerpVectors(handoffStartRef.current.pos, tmpTargetPos, ease);
        grp.position.copy(tmpVec);
        grp.scale.setScalar(
          THREE.MathUtils.lerp(handoffStartRef.current.scale, targetScale, ease)
        );
        grp.rotation.set(
          THREE.MathUtils.lerp(handoffStartRef.current.rot.x, tmpTargetRot.x, ease),
          THREE.MathUtils.lerp(handoffStartRef.current.rot.y, tmpTargetRot.y, ease),
          THREE.MathUtils.lerp(handoffStartRef.current.rot.z, tmpTargetRot.z, ease)
        );
        if (handoffStartRef.current.t >= 1) {
          handoffStartRef.current.active = false;
          setIsTransitioning(false);
        }
      } else {
        grp.position.x = THREE.MathUtils.damp(grp.position.x, tmpTargetPos.x, 12, dt);
        grp.position.y = THREE.MathUtils.damp(grp.position.y, tmpTargetPos.y, 12, dt);
        grp.position.z = THREE.MathUtils.damp(grp.position.z, tmpTargetPos.z, 12, dt);
        grp.scale.setScalar(
          THREE.MathUtils.damp(grp.scale.x, targetScale, 10, dt)
        );
        grp.rotation.x = THREE.MathUtils.damp(grp.rotation.x, tmpTargetRot.x, 8.5, dt);
        grp.rotation.y = THREE.MathUtils.damp(grp.rotation.y, tmpTargetRot.y, 8.5, dt);
        grp.rotation.z = THREE.MathUtils.damp(grp.rotation.z, tmpTargetRot.z, 8.5, dt);
      }
      grp.visible = true;
    } else {
      grp.visible = false;
    }
  });

  const activeFragrance = FRAGRANCES[selectedIndex] ?? FRAGRANCES[0];

  return (
    <>
      <ambientLight intensity={0.34} color="#fff1e2" />
      <directionalLight
        position={[4.5, 6.5, 5.5]}
        intensity={1.95}
        color="#fff6eb"
        castShadow
      />
      <directionalLight
        position={[-5, 2.5, 3.5]}
        intensity={1.2}
        color="#f5dec2"
      />
      <pointLight position={[0, -2.2, 2.2]} intensity={0.9} color="#ffd8ad" />

      {/* 5-Point High-Contrast Studio HDRI for sharp crystal glass rim highlights */}
      <Environment resolution={isMobile ? 128 : 256}>
        <color attach="background" args={["#231411"]} />
        <Lightformer
          form="rect"
          intensity={6.2}
          color="#fff8ef"
          position={[-1.2, 5.5, 3.2]}
          scale={[6.5, 2.2, 1]}
          target={[0, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={7.2}
          color="#fff6ea"
          position={[-6.5, 1.2, 2.6]}
          scale={[1.4, 9, 1]}
          target={[0, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={5.8}
          color="#ffeedb"
          position={[6.5, 1.0, 2.6]}
          scale={[1.5, 9, 1]}
          target={[0, 0, 0]}
        />
        <Lightformer
          form="ring"
          intensity={2.6}
          color="#edd8bf"
          position={[0, -4.4, 1.4]}
          scale={8}
          target={[0, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={1.4}
          color="#e8d8c8"
          position={[0, 0, 7.2]}
          scale={[9, 7, 1]}
          target={[0, 0, 0]}
        />
      </Environment>

      {/* Home Carousel Bottles */}
      {(!introDone || view === "home" || isTransitioning) && (
        <group visible={view === "home" || isTransitioning}>
          {FRAGRANCES.map((frag, idx) => (
            <group
              key={frag.id}
              ref={(el) => {
                bottleRefs.current[idx] = el;
              }}
            >
              <BottleMesh
                fragrance={frag}
                isHero={
                  Math.abs(wrapDelta(idx - selectedIndex, FRAGRANCES.length)) <= 1
                }
                lowTier={isMobile}
              />
            </group>
          ))}
        </group>
      )}

      {/* Single Active Bottle for Preloader & Product Flow */}
      <group
        ref={productBottleRef}
        visible={!introDone || view === "product"}
      >
        <BottleMesh fragrance={activeFragrance} isHero lowTier={isMobile} />
      </group>

      {!introDone && (
        <MistParticles spraying={introSpraying} origin={nozzleOrigin} />
      )}
    </>
  );
};

export const EcorceStage: React.FC<EcorceStageProps> = (props) => {
  return (
    <div
      className="fixed inset-0 pointer-events-none"
      style={{ zIndex: 30 }}
      aria-hidden="true"
    >
      <Canvas
        shadows
        dpr={[1, 2]}
        style={{ pointerEvents: "none" }}
        camera={{ position: [0, 0, 8.4], fov: 36 }}
        gl={{
          alpha: true,
          antialias: true,
          powerPreference: "high-performance",
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.04,
        }}
      >
        <StageContent {...props} />
      </Canvas>
    </div>
  );
};

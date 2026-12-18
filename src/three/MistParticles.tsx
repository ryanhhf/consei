"use client";

import React, { useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";

interface MistParticlesProps {
  spraying: boolean;
  origin: THREE.Vector3;
}

const COUNT = 420;

/**
 * Generates an organic multi-lobe wispy smoke texture (no bright spotlight center dot).
 */
function createSmokeTexture(): THREE.CanvasTexture {
  const size = 128;
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const ctx = c.getContext("2d")!;
  ctx.clearRect(0, 0, size, size);

  // Layer many off-center soft low-opacity puffs to form a natural turbulent smoke wisp
  const puffs = [
    { x: 64, y: 64, r: 42, a: 0.16 },
    { x: 48, y: 56, r: 34, a: 0.14 },
    { x: 80, y: 58, r: 32, a: 0.14 },
    { x: 58, y: 78, r: 35, a: 0.13 },
    { x: 74, y: 76, r: 30, a: 0.12 },
    { x: 52, y: 44, r: 26, a: 0.11 },
    { x: 76, y: 46, r: 24, a: 0.1 },
    { x: 40, y: 70, r: 24, a: 0.09 },
    { x: 88, y: 68, r: 22, a: 0.09 },
  ];

  for (const p of puffs) {
    const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r);
    g.addColorStop(0, `rgba(242, 234, 226, ${p.a})`);
    g.addColorStop(0.55, `rgba(230, 218, 206, ${p.a * 0.55})`);
    g.addColorStop(1, "rgba(230, 218, 206, 0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export const MistParticles: React.FC<MistParticlesProps> = ({
  spraying,
  origin,
}) => {
  const pointsRef = useRef<THREE.Points>(null);

  const {
    positions,
    velocities,
    ages,
    lifetimes,
    sizes,
    alphas,
    angles,
    spins,
    baseScales,
  } = useMemo(() => {
    const pos = new Float32Array(COUNT * 3);
    const vel = new Float32Array(COUNT * 3);
    const age = new Float32Array(COUNT);
    const life = new Float32Array(COUNT);
    const sz = new Float32Array(COUNT);
    const al = new Float32Array(COUNT);
    const ang = new Float32Array(COUNT);
    const sp = new Float32Array(COUNT);
    const bs = new Float32Array(COUNT);

    for (let i = 0; i < COUNT; i++) {
      age[i] = 99;
      life[i] = 1.1 + Math.random() * 1.1;
      al[i] = 0;
      sz[i] = 0;
      ang[i] = Math.random() * Math.PI * 2;
      sp[i] = (Math.random() - 0.5) * 1.4;
      bs[i] = 0.8 + Math.random() * 0.65;
    }

    return {
      positions: pos,
      velocities: vel,
      ages: age,
      lifetimes: life,
      sizes: sz,
      alphas: al,
      angles: ang,
      spins: sp,
      baseScales: bs,
    };
  }, []);

  const spawnCursor = useRef(0);
  const smokeTex = useMemo(() => createSmokeTexture(), []);

  const shaderMaterial = useMemo(() => {
    return new THREE.ShaderMaterial({
      uniforms: {
        uMap: { value: smokeTex },
        uColor: { value: new THREE.Color("#ece2d7") },
      },
      vertexShader: /* glsl */ `
        attribute float aSize;
        attribute float aAlpha;
        attribute float aAngle;
        varying float vAlpha;
        varying float vAngle;
        void main() {
          vAlpha = aAlpha;
          vAngle = aAngle;
          vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
          gl_PointSize = aSize * (340.0 / max(1.0, -mvPosition.z));
          gl_Position = projectionMatrix * mvPosition;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform sampler2D uMap;
        uniform vec3 uColor;
        varying float vAlpha;
        varying float vAngle;
        void main() {
          if (vAlpha <= 0.004) discard;
          vec2 uv = gl_PointCoord - vec2(0.5);
          float c = cos(vAngle);
          float s = sin(vAngle);
          vec2 rUv = vec2(uv.x * c - uv.y * s, uv.x * s + uv.y * c) + vec2(0.5);
          vec4 tex = texture2D(uMap, rUv);
          gl_FragColor = vec4(uColor * tex.rgb, tex.a * vAlpha);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.NormalBlending,
    });
  }, [smokeTex]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const pts = pointsRef.current;
    if (!pts) return;

    // Spray ONLY while pressed
    if (spraying) {
      const emitCount = 10;
      for (let e = 0; e < emitCount; e++) {
        const idx = spawnCursor.current % COUNT;
        spawnCursor.current++;
        ages[idx] = 0;
        lifetimes[idx] = 1.15 + Math.random() * 1.1;
        angles[idx] = Math.random() * Math.PI * 2;
        spins[idx] = (Math.random() - 0.5) * 1.5;
        baseScales[idx] = 0.75 + Math.random() * 0.7;

        positions[idx * 3] = origin.x + (Math.random() - 0.5) * 0.06;
        positions[idx * 3 + 1] = origin.y + (Math.random() - 0.5) * 0.05;
        positions[idx * 3 + 2] = origin.z + 0.28 + (Math.random() - 0.5) * 0.06;

        // Fan out as a mist spray cone from the atomizer
        const coneAngle = (Math.random() - 0.5) * 0.9;
        const speed = 2.6 + Math.random() * 2.4;
        velocities[idx * 3] = Math.sin(coneAngle) * speed * 0.95;
        velocities[idx * 3 + 1] = Math.cos(coneAngle) * speed * 1.0 + 0.55;
        velocities[idx * 3 + 2] = 0.25 + Math.random() * 0.85;
      }
    }

    for (let i = 0; i < COUNT; i++) {
      ages[i] += dt;
      const life = lifetimes[i];
      if (ages[i] >= life) {
        alphas[i] = 0;
        sizes[i] = 0;
        continue;
      }

      const norm = ages[i] / life; // 0 -> 1
      const t = ages[i];

      // Curl-like smoke turbulence
      const curlX =
        Math.sin(t * 3.8 + i * 0.7) * 0.55 + Math.cos(t * 2.1 + i) * 0.25;
      const curlY = Math.cos(t * 3.1 + i * 0.4) * 0.28 + 0.35;

      positions[i * 3] += (velocities[i * 3] + curlX) * dt;
      positions[i * 3 + 1] += (velocities[i * 3 + 1] + curlY) * dt;
      positions[i * 3 + 2] += velocities[i * 3 + 2] * dt;

      // Strong air drag slows aerosol jet into drifting smoke
      const drag = Math.pow(0.06, dt);
      velocities[i * 3] *= drag;
      velocities[i * 3 + 1] *= drag;
      velocities[i * 3 + 2] *= drag;

      angles[i] += spins[i] * dt;

      // Expand continuously like real smoke, fade smoothly out
      sizes[i] = (0.35 + Math.pow(norm, 0.7) * 3.1) * baseScales[i];
      const fadeIn = Math.min(1, norm / 0.08);
      const fadeOut = Math.pow(1 - norm, 1.55);
      alphas[i] = fadeIn * fadeOut * 0.55;
    }

    const geom = pts.geometry;
    (geom.attributes.position as THREE.BufferAttribute).needsUpdate = true;
    (geom.attributes.aSize as THREE.BufferAttribute).needsUpdate = true;
    (geom.attributes.aAlpha as THREE.BufferAttribute).needsUpdate = true;
    (geom.attributes.aAngle as THREE.BufferAttribute).needsUpdate = true;
  });

  return (
    <points ref={pointsRef} frustumCulled={false} material={shaderMaterial}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-aSize" args={[sizes, 1]} />
        <bufferAttribute attach="attributes-aAlpha" args={[alphas, 1]} />
        <bufferAttribute attach="attributes-aAngle" args={[angles, 1]} />
      </bufferGeometry>
    </points>
  );
};

"use client";

import * as THREE from "three";
import { FRAGRANCES, type Fragrance } from "@/data/fragrances";
import { getBottleDimensions } from "./BottleMesh";
import {
  getLabelTexture,
  getTravertineTextures,
  getWalnutTextures,
} from "./textures";

const snapshotCache = new Map<string, string>();
let inflightPromise: Promise<Map<string, string>> | null = null;

function buildRoundedBoxGeometry(
  w: number,
  h: number,
  d: number,
  desiredRadius: number
): THREE.BufferGeometry {
  const radius = Math.max(0.015, Math.min(desiredRadius, Math.min(w, h, d) * 0.44));
  const bevel = radius * 0.25;
  const shape = new THREE.Shape();
  const hw = Math.max(0.02, w / 2 - bevel);
  const hh = Math.max(0.02, h / 2 - bevel);
  const r = Math.min(radius, hw * 0.9, hh * 0.9);
  shape.moveTo(-hw + r, -hh);
  shape.lineTo(hw - r, -hh);
  shape.quadraticCurveTo(hw, -hh, hw, -hh + r);
  shape.lineTo(hw, hh - r);
  shape.quadraticCurveTo(hw, hh, hw - r, hh);
  shape.lineTo(-hw + r, hh);
  shape.quadraticCurveTo(-hw, hh, -hw, hh - r);
  shape.lineTo(-hw, -hh + r);
  shape.quadraticCurveTo(-hw, -hh, -hw + r, -hh);

  const depth = Math.max(0.04, d - bevel * 2);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 4,
    curveSegments: 12,
  });
  geo.center();
  return geo;
}

function createBottleGroup(fragrance: Fragrance): THREE.Group {
  const group = new THREE.Group();
  const dims = getBottleDimensions(fragrance.silhouette);
  const labelTex = getLabelTexture(fragrance);
  const walnut = getWalnutTextures();
  const travertine = getTravertineTextures();

  const bodyTopY = dims.h / 2;
  const col = new THREE.Color(fragrance.liquidColor);

  const liquidMat = new THREE.MeshPhysicalMaterial({
    color: col,
    emissive: col,
    emissiveIntensity: 0.14,
    roughness: 0.18,
    metalness: 0.0,
    clearcoat: 0.25,
    clearcoatRoughness: 0.15,
    envMapIntensity: 0.35,
  });

  const glassMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color("#ffffff"),
    transparent: true,
    opacity: 0.22,
    roughness: 0.015,
    metalness: 0.06,
    ior: 1.56,
    clearcoat: 1,
    clearcoatRoughness: 0.015,
    envMapIntensity: 2.8,
    reflectivity: 1,
    depthWrite: false,
  });

  const goldMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color("#e0bb66"),
    metalness: 0.95,
    roughness: 0.16,
    envMapIntensity: 2.0,
  });

  const liqW = dims.w - 0.16;
  const liqH = dims.h - 0.24;
  const liqD = dims.d - 0.16;

  const liquidGeo = dims.isCylinder
    ? new THREE.CylinderGeometry(liqW / 2, liqW / 2, liqH, 32)
    : buildRoundedBoxGeometry(liqW, liqH, liqD, dims.radius - 0.06);

  const liquidMesh = new THREE.Mesh(liquidGeo, liquidMat);
  liquidMesh.position.y = 0.02;
  group.add(liquidMesh);

  const glassGeo = dims.isCylinder
    ? new THREE.CylinderGeometry(dims.w / 2, dims.w / 2, dims.h, 36)
    : buildRoundedBoxGeometry(dims.w, dims.h, dims.d, dims.radius);
  const glassMesh = new THREE.Mesh(glassGeo, glassMat);
  group.add(glassMesh);

  // Sleek cylindrical gold collar & neck
  const collar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.135, 0.14, 0.14, 28),
    goldMat
  );
  collar.position.y = bodyTopY + 0.065;
  group.add(collar);

  const stem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.1, 0.1, 0.05, 20),
    goldMat
  );
  stem.position.y = bodyTopY + 0.15;
  group.add(stem);

  // Cap
  const collarTop = bodyTopY + 0.16;
  let capMesh: THREE.Mesh;
  switch (fragrance.capStyle) {
    case "walnut-sphere":
      capMesh = new THREE.Mesh(
        new THREE.SphereGeometry(0.355, 36, 36),
        new THREE.MeshPhysicalMaterial({
          map: walnut.map,
          bumpMap: walnut.bump,
          bumpScale: 0.018,
          roughness: 0.38,
          clearcoat: 0.22,
          envMapIntensity: 1.05,
        })
      );
      capMesh.position.y = collarTop + 0.33;
      break;
    case "ivory-cube":
      capMesh = new THREE.Mesh(
        buildRoundedBoxGeometry(0.56, 0.46, 0.46, 0.045),
        new THREE.MeshPhysicalMaterial({
          color: "#efe6d8",
          roughness: 0.26,
          clearcoat: 0.38,
          envMapIntensity: 1.3,
        })
      );
      capMesh.position.y = collarTop + 0.23;
      break;
    case "travertine-block":
      capMesh = new THREE.Mesh(
        buildRoundedBoxGeometry(0.78, 0.48, 0.5, 0.035),
        new THREE.MeshStandardMaterial({
          map: travertine.map,
          bumpMap: travertine.bump,
          bumpScale: 0.022,
          roughness: 0.56,
          envMapIntensity: 1.15,
        })
      );
      capMesh.position.y = collarTop + 0.24;
      break;
    case "obsidian-prism":
      capMesh = new THREE.Mesh(
        buildRoundedBoxGeometry(0.42, 0.56, 0.42, 0.035),
        new THREE.MeshPhysicalMaterial({
          color: "#120c0d",
          roughness: 0.09,
          metalness: 0.14,
          clearcoat: 1,
          envMapIntensity: 2.2,
        })
      );
      capMesh.position.y = collarTop + 0.28;
      break;
    case "ebony-cylinder":
      capMesh = new THREE.Mesh(
        new THREE.CylinderGeometry(0.27, 0.27, 0.48, 32),
        new THREE.MeshPhysicalMaterial({
          color: "#171011",
          roughness: 0.22,
          clearcoat: 0.7,
          envMapIntensity: 1.7,
        })
      );
      capMesh.position.y = collarTop + 0.24;
      break;
  }
  group.add(capMesh);

  // Front label
  const labelHeight = dims.h * 0.41;
  const labelWidth = dims.isCylinder ? 0.62 : dims.w * 0.48;
  if (dims.isCylinder) {
    const lbl = new THREE.Mesh(
      new THREE.CylinderGeometry(
        dims.w / 2 + 0.008,
        dims.w / 2 + 0.008,
        labelHeight,
        28,
        1,
        true,
        -0.62,
        1.24
      ),
      new THREE.MeshStandardMaterial({ map: labelTex, roughness: 0.74 })
    );
    lbl.position.y = 0.0;
    group.add(lbl);
  } else {
    const lbl = new THREE.Mesh(
      new THREE.PlaneGeometry(labelWidth, labelHeight),
      new THREE.MeshStandardMaterial({ map: labelTex, roughness: 0.74 })
    );
    lbl.position.z = dims.d / 2 + 0.012;
    group.add(lbl);
  }

  group.rotation.set(0.06, -0.22, 0);
  return group;
}

export async function generateBottleSnapshots(): Promise<Map<string, string>> {
  if (snapshotCache.size === FRAGRANCES.length) return snapshotCache;
  if (inflightPromise) return inflightPromise;

  inflightPromise = new Promise((resolve) => {
    if (typeof window === "undefined") {
      resolve(snapshotCache);
      return;
    }

    try {
      const width = 360;
      const height = 420;
      const renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true,
        preserveDrawingBuffer: true,
      });
      renderer.setSize(width, height);
      renderer.setPixelRatio(1);
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.08;

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(32, width / height, 0.1, 30);
      camera.position.set(0, 0.25, 4.35);
      camera.lookAt(0, 0.15, 0);

      const envScene = new THREE.Scene();
      envScene.background = new THREE.Color("#231411");
      const addPanel = (
        pos: [number, number, number],
        scale: [number, number, number],
        color: string
      ) => {
        const m = new THREE.Mesh(
          new THREE.PlaneGeometry(scale[0], scale[1]),
          new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide })
        );
        m.position.set(...pos);
        m.lookAt(0, 0, 0);
        envScene.add(m);
      };
      addPanel([-6, 2, 3], [1.6, 9, 1], "#fff6ea");
      addPanel([6, 1.5, 3], [1.6, 9, 1], "#ffeed9");
      addPanel([0, 6, 2], [7, 2.5, 1], "#ffffff");
      addPanel([0, -5, 2], [8, 8, 1], "#edd8bf");

      const pmrem = new THREE.PMREMGenerator(renderer);
      const envRT = pmrem.fromScene(envScene);
      scene.environment = envRT.texture;

      const ambient = new THREE.AmbientLight("#fff1e2", 0.42);
      const key = new THREE.DirectionalLight("#fff6eb", 2.0);
      key.position.set(4, 6, 5);
      const rim = new THREE.DirectionalLight("#f5dec2", 1.25);
      rim.position.set(-5, 2, 3);
      scene.add(ambient, key, rim);

      for (const frag of FRAGRANCES) {
        const grp = createBottleGroup(frag);
        scene.add(grp);
        renderer.render(scene, camera);
        snapshotCache.set(frag.id, renderer.domElement.toDataURL("image/png"));
        scene.remove(grp);
      }

      envRT.dispose();
      pmrem.dispose();
      renderer.dispose();
    } catch {
      // Fallback gracefully
    }

    resolve(snapshotCache);
  });

  return inflightPromise;
}

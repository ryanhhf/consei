"use client";

import React, { useMemo } from "react";
import * as THREE from "three";
import { RoundedBox } from "@react-three/drei";
import type { BottleSilhouette, CapStyle, Fragrance } from "@/data/fragrances";
import {
  getLabelTexture,
  getTravertineTextures,
  getWalnutTextures,
} from "./textures";

interface BottleMeshProps {
  fragrance: Fragrance;
  isHero?: boolean;
  lowTier?: boolean;
  opacity?: number;
}

export function getBottleDimensions(silhouette: BottleSilhouette): {
  w: number;
  h: number;
  d: number;
  radius: number;
  isCylinder?: boolean;
} {
  switch (silhouette) {
    case "pillow":
      return { w: 1.24, h: 1.1, d: 0.72, radius: 0.3 };
    case "square":
      return { w: 1.08, h: 1.24, d: 0.64, radius: 0.1 };
    case "wide":
      return { w: 1.38, h: 1.16, d: 0.64, radius: 0.12 };
    case "tall":
      return { w: 0.7, h: 1.48, d: 0.54, radius: 0.06 };
    case "cylinder":
      return { w: 0.94, h: 1.34, d: 0.94, radius: 0.47, isCylinder: true };
  }
}

function safeBoxRadius(
  w: number,
  h: number,
  d: number,
  desired: number
): number {
  return Math.max(0.015, Math.min(desired, Math.min(w, h, d) * 0.44));
}

export const BottleMesh: React.FC<BottleMeshProps> = ({
  fragrance,
  isHero = true,
  opacity = 1,
}) => {
  const dims = getBottleDimensions(fragrance.silhouette);
  const labelTex = useMemo(() => getLabelTexture(fragrance), [fragrance]);
  const walnut = useMemo(() => getWalnutTextures(), []);
  const travertine = useMemo(() => getTravertineTextures(), []);

  const bodyTopY = dims.h / 2;

  // Outer crystal glass shell
  const glassMaterial = useMemo(() => {
    return new THREE.MeshPhysicalMaterial({
      color: new THREE.Color("#ffffff"),
      transparent: true,
      opacity: isHero ? opacity * 0.2 : opacity * 0.22,
      roughness: 0.015,
      metalness: 0.06,
      ior: 1.56,
      clearcoat: 1,
      clearcoatRoughness: 0.015,
      specularIntensity: 1,
      specularColor: new THREE.Color("#fffaf2"),
      envMapIntensity: isHero ? 3.0 : 2.4,
      reflectivity: 1.0,
      depthWrite: false,
    });
  }, [isHero, opacity]);

  // Rich jewel-toned perfume liquid
  const liquidMaterial = useMemo(() => {
    const col = new THREE.Color(fragrance.liquidColor);
    return new THREE.MeshPhysicalMaterial({
      color: col,
      emissive: col,
      emissiveIntensity: 0.14,
      roughness: 0.18,
      metalness: 0.0,
      clearcoat: 0.25,
      clearcoatRoughness: 0.14,
      ior: 1.38,
      transparent: opacity < 1,
      opacity: opacity * 0.98,
      envMapIntensity: 0.35,
    });
  }, [fragrance.liquidColor, opacity]);

  // Sleek champagne gold hardware
  const goldMaterial = useMemo(() => {
    return new THREE.MeshStandardMaterial({
      color: new THREE.Color("#e0bb66"),
      metalness: 0.95,
      roughness: 0.16,
      envMapIntensity: 2.0,
      transparent: opacity < 1,
      opacity,
    });
  }, [opacity]);

  const tubeMaterial = useMemo(() => {
    return new THREE.MeshStandardMaterial({
      color: new THREE.Color("#fbf4ea"),
      transparent: true,
      opacity: opacity * 0.3,
      roughness: 0.08,
      metalness: 0.25,
    });
  }, [opacity]);

  const renderCap = (style: CapStyle) => {
    const collarTop = bodyTopY + 0.16;
    switch (style) {
      case "walnut-sphere":
        return (
          <mesh position={[0, collarTop + 0.33, 0]} castShadow receiveShadow>
            <sphereGeometry args={[0.355, 44, 44]} />
            <meshPhysicalMaterial
              map={walnut.map}
              bumpMap={walnut.bump}
              bumpScale={0.018}
              roughness={0.38}
              metalness={0.03}
              clearcoat={0.22}
              clearcoatRoughness={0.28}
              envMapIntensity={1.05}
              transparent={opacity < 1}
              opacity={opacity}
            />
          </mesh>
        );
      case "ivory-cube":
        return (
          <RoundedBox
            args={[0.56, 0.46, 0.46]}
            radius={safeBoxRadius(0.56, 0.46, 0.46, 0.045)}
            smoothness={5}
            position={[0, collarTop + 0.23, 0]}
            castShadow
            receiveShadow
          >
            <meshPhysicalMaterial
              color="#efe6d8"
              roughness={0.26}
              metalness={0.02}
              clearcoat={0.38}
              clearcoatRoughness={0.22}
              envMapIntensity={1.3}
              transparent={opacity < 1}
              opacity={opacity}
            />
          </RoundedBox>
        );
      case "travertine-block":
        return (
          <RoundedBox
            args={[0.78, 0.48, 0.5]}
            radius={safeBoxRadius(0.78, 0.48, 0.5, 0.035)}
            smoothness={5}
            position={[0, collarTop + 0.24, 0]}
            castShadow
            receiveShadow
          >
            <meshStandardMaterial
              map={travertine.map}
              bumpMap={travertine.bump}
              bumpScale={0.022}
              roughness={0.56}
              metalness={0.02}
              envMapIntensity={1.15}
              transparent={opacity < 1}
              opacity={opacity}
            />
          </RoundedBox>
        );
      case "obsidian-prism":
        return (
          <RoundedBox
            args={[0.42, 0.56, 0.42]}
            radius={safeBoxRadius(0.42, 0.56, 0.42, 0.035)}
            smoothness={5}
            position={[0, collarTop + 0.28, 0]}
            castShadow
            receiveShadow
          >
            <meshPhysicalMaterial
              color="#120c0d"
              roughness={0.09}
              metalness={0.14}
              clearcoat={1}
              clearcoatRoughness={0.04}
              envMapIntensity={2.2}
              transparent={opacity < 1}
              opacity={opacity}
            />
          </RoundedBox>
        );
      case "ebony-cylinder":
        return (
          <mesh position={[0, collarTop + 0.24, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.27, 0.27, 0.48, 40]} />
            <meshPhysicalMaterial
              color="#171011"
              roughness={0.22}
              metalness={0.08}
              clearcoat={0.7}
              clearcoatRoughness={0.14}
              envMapIntensity={1.7}
              transparent={opacity < 1}
              opacity={opacity}
            />
          </mesh>
        );
    }
  };

  const labelWidth = dims.isCylinder ? 0.62 : dims.w * 0.48;
  const labelHeight = dims.h * 0.41;
  const labelZ = dims.d / 2 + 0.008;

  const liqW = dims.w - 0.16;
  const liqH = dims.h - 0.24;
  const liqD = dims.d - 0.16;
  const liqY = 0.02;

  const outerRadius = safeBoxRadius(dims.w, dims.h, dims.d, dims.radius);
  const innerRadius = safeBoxRadius(liqW, liqH, liqD, dims.radius - 0.06);

  return (
    <group>
      {/* Inner Perfume Liquid Core */}
      {dims.isCylinder ? (
        <mesh position={[0, liqY, 0]} material={liquidMaterial}>
          <cylinderGeometry args={[liqW / 2, liqW / 2, liqH, 36]} />
        </mesh>
      ) : (
        <RoundedBox
          args={[liqW, liqH, liqD]}
          radius={innerRadius}
          smoothness={5}
          position={[0, liqY, 0]}
          material={liquidMaterial}
        />
      )}

      {/* Subtle Capillary Dip Tube */}
      <mesh
        position={[0.02, 0.0, 0]}
        rotation={[0, 0, -0.03]}
        material={tubeMaterial}
      >
        <cylinderGeometry args={[0.018, 0.018, dims.h - 0.18, 12]} />
      </mesh>

      {/* Outer Thick Crystal Glass Body */}
      {dims.isCylinder ? (
        <mesh castShadow receiveShadow material={glassMaterial}>
          <cylinderGeometry args={[dims.w / 2, dims.w / 2, dims.h, 44]} />
        </mesh>
      ) : (
        <RoundedBox
          args={[dims.w, dims.h, dims.d]}
          radius={outerRadius}
          smoothness={6}
          castShadow
          receiveShadow
          material={glassMaterial}
        />
      )}

      {/* Sleek Straight Cylindrical Gold Collar & Neck */}
      <mesh position={[0, bodyTopY + 0.065, 0]} material={goldMaterial}>
        <cylinderGeometry args={[0.135, 0.14, 0.14, 32]} />
      </mesh>
      <mesh position={[0, bodyTopY + 0.15, 0]} material={goldMaterial}>
        <cylinderGeometry args={[0.1, 0.1, 0.05, 24]} />
      </mesh>

      {/* Cap */}
      {renderCap(fragrance.capStyle)}

      {/* Recessed Cotton-Stock Front Label */}
      {dims.isCylinder ? (
        <mesh position={[0, 0.0, 0]}>
          <cylinderGeometry
            args={[
              dims.w / 2 + 0.006,
              dims.w / 2 + 0.006,
              labelHeight,
              32,
              1,
              true,
              -0.62,
              1.24,
            ]}
          />
          <meshStandardMaterial
            map={labelTex}
            roughness={0.74}
            metalness={0.03}
            transparent={opacity < 1}
            opacity={opacity}
          />
        </mesh>
      ) : (
        <mesh position={[0, 0.0, labelZ]}>
          <planeGeometry args={[labelWidth, labelHeight]} />
          <meshStandardMaterial
            map={labelTex}
            roughness={0.74}
            metalness={0.03}
            transparent={opacity < 1}
            opacity={opacity}
          />
        </mesh>
      )}
    </group>
  );
};

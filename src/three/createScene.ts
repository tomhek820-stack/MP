import * as THREE from "three";

export interface ThreeSceneOptions {
  background?: string;
  accent?: string;
}

/** Reusable Three.js scene graph. A renderer (browser/WebGL or a host adapter) owns output. */
export function createMotionScene(options: ThreeSceneOptions = {}) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(options.background ?? "#070A12");
  const camera = new THREE.PerspectiveCamera(38, 16 / 9, 0.1, 100);
  camera.position.set(0, 0.2, 7);
  const key = new THREE.DirectionalLight(0xffffff, 3.2);
  key.position.set(3, 4, 5);
  scene.add(key, new THREE.AmbientLight(0x7890bb, 1.1));
  const geometry = new THREE.IcosahedronGeometry(1.25, 2);
  const material = new THREE.MeshStandardMaterial({
    color: options.accent ?? "#00D9FF",
    metalness: 0.72,
    roughness: 0.22,
    emissive: options.accent ?? "#00D9FF",
    emissiveIntensity: 0.12
  });
  const hero = new THREE.Mesh(geometry, material);
  scene.add(hero);
  return {scene, camera, hero, dispose: () => { geometry.dispose(); material.dispose(); }};
}

import React from "react";
import {ThreeCanvas} from "@remotion/three";
import {interpolate, useCurrentFrame, useVideoConfig} from "remotion";

const Hero: React.FC = () => {
  const frame = useCurrentFrame();
  const scale = interpolate(Math.sin(frame / 18), [-1, 1], [0.88, 1.08]);
  return <>
    <ambientLight intensity={0.55} />
    <directionalLight position={[4, 5, 6]} intensity={2.8} />
    <pointLight position={[-4, -2, 2]} intensity={45} color="#00D9FF" />
    <mesh rotation={[frame * 0.009, frame * 0.014, frame * 0.006]} scale={scale}>
      <icosahedronGeometry args={[1.45, 2]} />
      <meshStandardMaterial color="#00BFEA" metalness={0.78} roughness={0.2} emissive="#003C5A" emissiveIntensity={0.5} />
    </mesh>
    <mesh rotation={[Math.PI / 2, 0, frame * -0.004]}>
      <torusGeometry args={[2.05, 0.018, 12, 120]} />
      <meshStandardMaterial color="#7C5CFF" metalness={0.6} emissive="#382080" emissiveIntensity={1.1} />
    </mesh>
  </>;
};

export const ThreeVideo: React.FC = () => {
  const {width, height} = useVideoConfig();
  return <ThreeCanvas width={width} height={height} camera={{fov: 38, position: [0, 0, 7]}} style={{backgroundColor: "#070A12"}}>
    <Hero />
  </ThreeCanvas>;
};

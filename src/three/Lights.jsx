import { useRef } from 'react';

/**
 * Studio lighting for photorealistic product rendering.
 * Animates to a warm, cinematic amber mood on scroll.
 */
export default function Lights() {
  const ambientRef = useRef();
  const keyLightRef = useRef();
  const fillLightRef = useRef();
  const rimLightRef = useRef();
  const bounceLightRef = useRef();

  // The lighting is now static to match the hero page across the entire scroll experience.

  return (
    <>
      <ambientLight ref={ambientRef} intensity={0.5} color="#fff8f0" />

      <directionalLight
        ref={keyLightRef}
        position={[-3, 6, 4]}
        intensity={2.1}
        color="#fff4e8"
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-far={20}
        shadow-camera-left={-5}
        shadow-camera-right={5}
        shadow-camera-top={5}
        shadow-camera-bottom={-5}
        shadow-bias={-0.0002}
      />

      <directionalLight
        ref={fillLightRef}
        position={[2, 2, 5]}
        intensity={1.0}
        color="#ffe8d5"
      />

      <directionalLight
        ref={rimLightRef}
        position={[4, 3, -4]}
        intensity={0.75}
        color="#c8d0e0"
      />

      <pointLight
        ref={bounceLightRef}
        position={[0, -2, 2]}
        intensity={0.48}
        color="#D97A50"
        distance={10}
        decay={2}
      />
    </>
  );
}

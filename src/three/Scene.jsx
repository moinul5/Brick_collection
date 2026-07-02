import React, { useMemo, useRef, useLayoutEffect, useEffect } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lights from './Lights';
import Environment from './Environment';
import Brick from './Brick';

gsap.registerPlugin(ScrollTrigger);

// Floating raw volcanic stone debris
function FloatingDebris({ count = 10, materialRef }) {
  const groupRef = useRef();
  const debris = useMemo(() => {
    const items = [];
    for (let i = 0; i < count; i++) {
      const scale = 0.05 + Math.random() * 0.1;
      items.push({
        position: [
          (Math.random() - 0.5) * 4.2,
          (Math.random() - 0.5) * 3.0 + 0.8,
          (Math.random() - 0.5) * 2.5
        ],
        rotation: [Math.random() * Math.PI, Math.random() * Math.PI, 0],
        scale: [scale, scale * (0.85 + Math.random() * 0.3), scale],
        speed: 0.12 + Math.random() * 0.18,
        wobbleSpeed: 0.4 + Math.random() * 0.8,
      });
    }
    return items;
  }, [count]);

  useFrame((state, delta) => {
    if (groupRef.current) {
      groupRef.current.children.forEach((child, index) => {
        const item = debris[index];
        child.rotation.x += item.speed * delta;
        child.rotation.y += item.speed * 0.6 * delta;
        child.position.y += Math.sin(state.clock.getElapsedTime() * item.wobbleSpeed + index) * 0.0006;
      });
    }
  });

  return (
    <group ref={groupRef}>
      {debris.map((item, i) => (
        <mesh key={i} position={item.position} rotation={item.rotation} scale={item.scale} castShadow>
          <icosahedronGeometry args={[1, 0]} />
          <meshStandardMaterial ref={i === 0 ? materialRef : null} color="#141414" roughness={0.95} metalness={0.08} transparent />
        </mesh>
      ))}
    </group>
  );
}

// 3D floating dust particles
function DustParticles3D({ count = 50 }) {
  const pointsRef = useRef();
  const [positions, speeds] = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const spd = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 5.5;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 5.0;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 4.0;
      spd[i] = 0.04 + Math.random() * 0.08;
    }
    return [pos, spd];
  }, [count]);

  useFrame((state, delta) => {
    if (pointsRef.current) {
      const posAttr = pointsRef.current.geometry.attributes.position;
      const array = posAttr.array;
      const time = state.clock.getElapsedTime();
      
      for (let i = 0; i < count; i++) {
        array[i * 3 + 1] += speeds[i] * delta;
        array[i * 3] += Math.sin(time + i) * 0.0008;
        if (array[i * 3 + 1] > 3) array[i * 3 + 1] = -3;
      }
      posAttr.needsUpdate = true;
    }
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial color="#C8A54A" size={0.03} transparent opacity={0.35} sizeAttenuation={true} depthWrite={false} />
    </points>
  );
}

// ============================================================================
// ANIMATED SCENE CONTENT
// This component manages the GSAP ScrollTrigger logic for the 3D scene
// ============================================================================
function AnimatedSceneContent({ mouseOffset, engravingText, legacyCreated }) {
  const { camera, scene } = useThree();
  
  // Refs for animation
  const sceneGroupRef = useRef();
  const brickGroupRef = useRef();
  const pedestalRef = useRef();
  const legacySpotRef = useRef();
  const debrisMatRef = useRef(); // We'll share a material opacity tween here

  useLayoutEffect(() => {
    // We need to wait for the DOM trigger to exist
    const trigger = document.querySelector('.hero-section');
    if (!trigger || !sceneGroupRef.current) return;

    // Set initial responsive position (offset to the right for Hero layout)
    // On small screens we might want it centered, but for now we assume desktop right-split
    const isMobile = window.innerWidth < 1024;
    const initialX = isMobile ? 0 : 1.75;
    sceneGroupRef.current.position.x = initialX;

    // Create GSAP ScrollTrigger timeline matching the Hero pinning duration
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: trigger,
          start: "top top",
          end: "+=100%",
          scrub: true,
        }
      });

      // 1. Move entire scene group to center (X -> 0)
      tl.to(sceneGroupRef.current.position, {
        x: 0,
        duration: 1,
        ease: "power2.inOut"
      }, 0);

      // 2. Camera follows brick downward (subtle)
      tl.to(camera.position, {
        y: -0.2, // move camera down slightly
        z: 9.5,  // pull back slightly for cinematic framing
        duration: 1,
        ease: "power2.inOut"
      }, 0);

      // 3. Brick animation (moves down, rotates)
      tl.to(brickGroupRef.current.position, {
        y: -1.2, // moves down to center
        duration: 1,
        ease: "power2.inOut"
      }, 0);
      tl.to(brickGroupRef.current.rotation, {
        y: Math.PI * 0.45, // elegant rotation
        x: 0.15,
        duration: 1,
        ease: "power2.inOut"
      }, 0);

      // 4. Removed pedestal and shadow animations since they were deleted from the scene.

      // 5. Removed lighting and fog animations to keep the environment exactly the same as the hero page.

      const legacyTrigger = document.querySelector('#craftsmanship');
      if (legacyTrigger && pedestalRef.current && legacySpotRef.current) {
        const targetX = window.innerWidth < 1024 ? 0 : -2.25;
        const targetScale = window.innerWidth < 1024 ? 0.9 : 1.14;

        gsap.set(pedestalRef.current.material, { opacity: 0 });
        gsap.set(legacySpotRef.current, { intensity: 0 });

        const legacyTl = gsap.timeline({
          scrollTrigger: {
            trigger: legacyTrigger,
            start: 'top 78%',
            end: 'top 18%',
            scrub: true,
          },
        });

        legacyTl
          .to(sceneGroupRef.current.position, { x: targetX, duration: 1, ease: 'power2.out' }, 0)
          .to(brickGroupRef.current.position, { y: 0.55, duration: 1, ease: 'power2.out' }, 0)
          .to(brickGroupRef.current.rotation, { x: 0.04, y: 0.12, z: -0.04, duration: 1, ease: 'power2.out' }, 0)
          .to(brickGroupRef.current.scale, { x: targetScale, y: targetScale, z: targetScale, duration: 1, ease: 'power2.out' }, 0)
          .to(camera.position, { y: 0.15, z: 8.2, duration: 1, ease: 'power2.out' }, 0)
          .to(pedestalRef.current.material, { opacity: 1, duration: 0.45, ease: 'power2.out' }, 0.1)
          .to(legacySpotRef.current, { intensity: 2.6, duration: 0.6, ease: 'power2.out' }, 0.05);
      }

    });

    return () => ctx.revert();
  }, [camera, scene]);

  useEffect(() => {
    if (!legacyCreated || !brickGroupRef.current || !legacySpotRef.current) return;

    gsap.to(brickGroupRef.current.rotation, {
      y: brickGroupRef.current.rotation.y + Math.PI * 0.55,
      duration: 1.8,
      ease: 'power2.inOut',
    });
    gsap.to(legacySpotRef.current, {
      intensity: 3.4,
      duration: 0.8,
      yoyo: true,
      repeat: 1,
      ease: 'power2.inOut',
    });
  }, [legacyCreated]);

  return (
    <>
      <Lights />
      <Environment />

      <group ref={sceneGroupRef}>
        <spotLight
          ref={legacySpotRef}
          position={[-2.4, 4.6, 3.2]}
          angle={0.44}
          penumbra={0.8}
          distance={8}
          decay={2}
          color="#ffd19a"
          castShadow
        />

        <mesh ref={pedestalRef} position={[0, -1.15, 0]} scale={[1.7, 0.36, 1.05]} receiveShadow castShadow>
          <cylinderGeometry args={[1, 1.12, 1, 64, 1]} />
          <meshStandardMaterial
            color="#070707"
            roughness={0.82}
            metalness={0.18}
            transparent
            opacity={0}
          />
        </mesh>

        {/* Brick wrapped in a group so we can animate its transform without modifying Brick.jsx */}
        <group ref={brickGroupRef}>
          <Brick position={[0, -0.2, 0]} mouseOffset={mouseOffset} engravingText={engravingText} />
        </group>

        <FloatingDebris count={10} materialRef={debrisMatRef} />
        <DustParticles3D count={40} />
      </group>
    </>
  );
}

// ============================================================================
// MAIN SCENE CANVAS
// ============================================================================
export default function Scene({ mouseOffset, engravingText, legacyCreated }) {
  return (
    <Canvas
      shadows
      camera={{ position: [0, 0.5, 9.0], fov: 25 }}
      gl={{ 
        antialias: true, 
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.18 
      }}
      onCreated={({ scene }) => {
        // Initial dark luxury fog
        scene.fog = new THREE.FogExp2('#090909', 0.11);
      }}
    >
      <AnimatedSceneContent mouseOffset={mouseOffset} engravingText={engravingText} legacyCreated={legacyCreated} />
    </Canvas>
  );
}

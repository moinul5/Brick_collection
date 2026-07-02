import React, { useState } from 'react';
import { ReactLenis } from 'lenis/react';
import { useScrollAnimation } from './hooks/useScrollAnimation';
import { useMouseParallax } from './hooks/useMouseParallax';
import DustParticles from './components/Common/DustParticles';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import Journey from './components/Journey';
import Heritage from './components/Heritage';
import Personalize from './components/Personalize';
import Reviews from './components/Reviews';
import Footer from './components/Footer';
import Scene from './three/Scene';

export default function App() {
  const [legacyName, setLegacyName] = useState('');
  const [legacyCreated, setLegacyCreated] = useState(false);

  // Initialize GSAP & ScrollTrigger configurations
  useScrollAnimation();
  
  // Mouse parallax hook for smooth WebGL reaction - moved to App level so Scene can access it globally
  const mouse = useMouseParallax(0.8, 0.05);

  return (
    // Wrap entire layout in Lenis for global smooth scroll normalization
    <ReactLenis root options={{ lerp: 0.08, duration: 1.2, smoothWheel: true }}>
      <div className="relative min-h-screen bg-[#090909] text-white selection:bg-luxury-gold selection:text-black">
        
        {/* Transparent Fixed Luxury Header */}
        <Navbar />

        {/* Global Cinematic Canvas Background Overlay */}
        <DustParticles />

        {/* Hero Background Elements (moved behind the 3D Canvas) */}
        <div className="fixed inset-0 radial-warm-light pointer-events-none z-[-2]" />
        <div 
          className="fixed inset-0 mix-blend-screen opacity-[0.35] pointer-events-none z-[-2]"
          style={{
            backgroundImage: "url('/textures/satin_backdrop.png')",
            backgroundSize: 'cover',
            backgroundPosition: 'center',
          }}
        />

        {/* Global 3D Scene - fixed behind all scrolling content */}
        <div className="fixed inset-0 z-0 pointer-events-none">
          <Scene mouseOffset={mouse} engravingText={legacyName} legacyCreated={legacyCreated} />
        </div>

        {/* Continuous Single Page Storytelling Layout */}
        <main id="home" className="relative z-10 pointer-events-none">
          {/* Child sections will enable pointer events where needed */}
          <Hero />
          
          <Journey />
          
          <Heritage />
          
          <Reviews />
          
          <Personalize 
            legacyName={legacyName}
            setLegacyName={setLegacyName}
            legacyCreated={legacyCreated}
            setLegacyCreated={setLegacyCreated}
          />
        </main>

        {/* Luxury Footer */}
        <div className="relative z-10 pointer-events-auto">
          <Footer />
        </div>
      </div>
    </ReactLenis>
  );
}

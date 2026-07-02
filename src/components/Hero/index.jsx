import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export default function Hero() {
  const heroRef = useRef(null);
  const leftColRef = useRef(null);
  const certRef = useRef(null);
  const scrollIndicatorRef = useRef(null);

  useEffect(() => {
    // Create the pinning ScrollTrigger for the cinematic transition
    const ctx = gsap.context(() => {
      // Timeline for fading out Hero UI elements
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: heroRef.current,
          start: "top top",
          end: "+=100%", // Animates over one full viewport height of scrolling
          pin: true,
          scrub: true,
        }
      });

      // Fade out left column, certificate, and scroll indicator
      tl.to([leftColRef.current, certRef.current, scrollIndicatorRef.current], {
        opacity: 0,
        y: -30,
        duration: 1,
        ease: "power2.inOut",
        stagger: 0.1
      });

    }, heroRef);

    return () => ctx.revert();
  }, []);

  const diamondIcon = (
    <svg className="w-4 h-4 text-luxury-gold" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M6 3h12l4 6-10 12L2 9z" />
    </svg>
  );

  const shieldIcon = (
    <svg className="w-4 h-4 text-luxury-gold" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      <path d="M12 8v8M9 12h6" />
    </svg>
  );

  const crownIcon = (
    <svg className="w-4 h-4 text-luxury-gold" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M2 4l3 12h14l3-12-6 7-4-7-4 7-6-7z" fill="currentColor" stroke="none" />
    </svg>
  );

  const rosetteIcon = (
    <svg className="w-7 h-7 text-luxury-gold mr-3.5 flex-shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <circle cx="12" cy="8" r="7" />
      <path d="M8.21 13.89L7 23l5-3 5 3-1.21-9.12" />
      <circle cx="12" cy="8" r="3.2" fill="currentColor" />
    </svg>
  );

  const playIcon = (
    <svg className="w-3 h-3 text-white ml-2.5" viewBox="0 0 24 24" fill="currentColor">
      <path d="M8 5v14l11-7z" />
    </svg>
  );

  const arrowRightIcon = (
    <svg className="w-4.5 h-4.5 text-black ml-2.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
      <line x1="5" y1="12" x2="19" y2="12" />
      <polyline points="12 5 19 12 12 19" />
    </svg>
  );

  return (
    <section ref={heroRef} className="hero-section relative w-full min-h-screen flex flex-col justify-between pt-28 pb-8 pointer-events-none">
      
      <div className="max-w-7xl mx-auto w-full px-6 md:px-12 lg:px-16 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-6 items-center relative z-10 flex-grow pointer-events-none">
        
        {/* Left Side: Product Details Column */}
        <div ref={leftColRef} className="lg:col-span-6 flex flex-col justify-center text-left relative z-20 pointer-events-auto">
          {/* Badge: Diamond icon + Limited Edition */}
          <div className="mb-5 flex animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
            <span className="flex items-center space-x-2 px-4 py-1.5 rounded-md border border-luxury-gold/30 bg-luxury-gold/5 font-sans text-[10px] uppercase tracking-[0.25em] text-luxury-gold font-bold">
              {diamondIcon}
              <span>Limited Edition</span>
            </span>
          </div>

          <h1 className="font-serif text-4xl md:text-5xl xl:text-6xl font-bold tracking-tight text-white mb-2 leading-[1.15]">
            <div className="overflow-hidden">
              <div className="animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
                NOT JUST A BRICK.
              </div>
            </div>
            <div className="overflow-hidden">
              <div className="text-luxury-gold animate-fade-in-up" style={{ animationDelay: '0.32s' }}>
                IT'S A LEGACY.
              </div>
            </div>
          </h1>

          <div className="w-11 h-0.5 bg-luxury-gold/60 my-5 animate-fade-in-up" style={{ animationDelay: '0.42s' }} />

          <div 
            className="font-sans text-xs md:text-sm tracking-wide text-text-secondary/90 leading-relaxed mb-8 max-w-lg animate-fade-in-up"
            style={{ animationDelay: '0.48s' }}
          >
            <p>Forged by time. Chosen by legends.</p>
            <p className="mt-0.5">Own a piece of history that built the world.</p>
          </div>

          <div 
            className="flex flex-wrap items-center gap-x-6 gap-y-3.5 mb-10 py-3.5 border-t border-b border-white/5 max-w-xl animate-fade-in-up"
            style={{ animationDelay: '0.55s' }}
          >
            <div className="flex items-center space-x-2">
              {diamondIcon}
              <span className="font-sans text-[9px] uppercase tracking-[0.2em] text-white/90 font-bold">Premium Quality</span>
            </div>
            <div className="hidden sm:block h-3.5 w-[1px] bg-white/10" />
            <div className="flex items-center space-x-2">
              {shieldIcon}
              <span className="font-sans text-[9px] uppercase tracking-[0.2em] text-white/90 font-bold">Built To Last</span>
            </div>
            <div className="hidden sm:block h-3.5 w-[1px] bg-white/10" />
            <div className="flex items-center space-x-2">
              {crownIcon}
              <span className="font-sans text-[9px] uppercase tracking-[0.2em] text-white/90 font-bold">Exclusive Ownership</span>
            </div>
          </div>

          <div className="flex flex-wrap gap-4.5 mb-10 animate-fade-in-up pointer-events-auto" style={{ animationDelay: '0.65s' }}>
            <a href="#purchase" className="flex items-center px-8 py-3.5 rounded-md bg-gradient-to-r from-luxury-gold to-dark-gold text-black font-sans text-xs uppercase tracking-[0.25em] font-bold hover:brightness-110 shadow-lg shadow-luxury-gold/10 hover:shadow-luxury-gold/25 transition-all duration-300 transform hover:-translate-y-0.5">
              <span>Buy The Brick</span>
              {arrowRightIcon}
            </a>
            <a href="#story" className="flex items-center px-8 py-3.5 rounded-md bg-transparent border border-white/15 text-white font-sans text-xs uppercase tracking-[0.25em] font-bold hover:bg-white/5 hover:border-white/30 transition-all duration-300 transform hover:-translate-y-0.5">
              <span>Discover Story</span>
              {playIcon}
            </a>
          </div>

          <div className="flex items-center space-x-4 animate-fade-in-up" style={{ animationDelay: '0.75s' }}>
            <div className="flex -space-x-2.5">
              <div className="w-6.5 h-6.5 rounded-full border border-luxury-gold/60 bg-gradient-to-tr from-deep-clay to-luxury-gold flex items-center justify-center text-[7px] font-sans font-bold text-white">L1</div>
              <div className="w-6.5 h-6.5 rounded-full border border-luxury-gold/60 bg-gradient-to-tr from-[#090909] to-luxury-gold flex items-center justify-center text-[7px] font-sans font-bold text-white">L2</div>
            </div>
            <span className="font-sans text-[9px] uppercase tracking-[0.25em] text-luxury-gold font-bold">10K+ Legends Own It</span>
          </div>
        </div>

        {/* Right Side: Certificate overlay (3D scene is now globally fixed behind this) */}
        <div className="lg:col-span-6 h-[50vh] md:h-[58vh] lg:h-[72vh] w-full relative z-10 flex justify-end items-end pointer-events-none">
          <motion.div
            ref={certRef}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.0, ease: [0.16, 1, 0.3, 1], delay: 0.8 }}
            className="absolute bottom-4 -right-2 md:-right-12 lg:-right-24 bg-[#111111]/85 backdrop-blur-md border border-luxury-gold/30 rounded-md p-4 max-w-[280px] text-left shadow-2xl pointer-events-auto transition-transform hover:-translate-y-0.5"
          >
            <div className="flex items-center mb-1.5">
              {rosetteIcon}
              <div className="flex flex-col">
                <span className="font-sans text-[8px] uppercase tracking-[0.2em] text-luxury-gold/80 font-bold">Certificate of</span>
                <h4 className="font-serif text-sm tracking-wide text-white font-bold leading-tight uppercase">Authenticity</h4>
              </div>
            </div>
            <p className="font-sans text-[10px] text-text-secondary/65 leading-relaxed pl-1">
              Each brick comes with a unique ID & ownership card.
            </p>
          </motion.div>
        </div>
      </div>

      {/* Bottom Center: Interactive Scroll indicator */}
      <div ref={scrollIndicatorRef} className="relative z-10 w-full flex flex-col items-center justify-center pointer-events-none mt-4 pb-8">
        <div className="flex flex-col items-center text-center opacity-85 hover:opacity-100 transition-opacity duration-300 pointer-events-auto cursor-pointer">
          <div className="w-4 h-7 rounded-full border border-luxury-gold/40 flex justify-center p-1.5 mb-2">
            <motion.div animate={{ y: [0, 4, 0] }} transition={{ repeat: Infinity, duration: 1.4, ease: "easeInOut" }} className="w-1.0 h-1.0 bg-luxury-gold rounded-full" />
          </div>
          <span className="font-sans text-[8px] uppercase tracking-[0.4em] text-text-secondary font-bold pl-1">Scroll</span>
        </div>
      </div>
    </section>
  );
}

import { useEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

// Register the ScrollTrigger plugin
gsap.registerPlugin(ScrollTrigger);

/**
 * Reusable hook to initialize GSAP ScrollTrigger configurations.
 * Coordinates GSAP timelines with the Lenis smooth scrolling context.
 */
export function useScrollAnimation() {
  useEffect(() => {
    // Configure defaults for ScrollTrigger
    ScrollTrigger.config({
      autoRefreshEvents: 'visibilitychange,DOMContentLoaded,load,resize',
    });

    // Refresh ScrollTrigger when all elements are fully loaded
    const handleLoad = () => {
      ScrollTrigger.refresh();
    };

    window.addEventListener('load', handleLoad);
    
    // Trigger recalculation on window resize with a small delay
    let resizeTimeout;
    const handleResize = () => {
      clearTimeout(resizeTimeout);
      resizeTimeout = setTimeout(() => {
        ScrollTrigger.refresh();
      }, 200);
    };
    
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('load', handleLoad);
      window.removeEventListener('resize', handleResize);
      clearTimeout(resizeTimeout);
    };
  }, []);

  return gsap;
}

export { gsap, ScrollTrigger };

import { useEffect, useState } from 'react';

/**
 * Custom hook to calculate smooth mouse parallax offsets.
 * Normalizes cursor position to range [-0.5, 0.5] and lerps values for cinematic motion.
 * 
 * @param {number} sensitivity - Multiplier for motion magnitude.
 * @param {number} lerpFactor - Interpolation speed (lower = smoother, higher = snappier).
 */
export function useMouseParallax(sensitivity = 1, lerpFactor = 0.05) {
  const [mouse, setMouse] = useState({ x: 0, y: 0, targetX: 0, targetY: 0 });

  useEffect(() => {
    const handleMouseMove = (event) => {
      // Normalize target coordinates to range [-0.5, 0.5]
      const targetX = (event.clientX / window.innerWidth) - 0.5;
      const targetY = (event.clientY / window.innerHeight) - 0.5;
      
      setMouse((prev) => ({
        ...prev,
        targetX: targetX * sensitivity,
        targetY: targetY * sensitivity,
      }));
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, [sensitivity]);

  useEffect(() => {
    let animationFrameId;

    const updateParallax = () => {
      setMouse((prev) => {
        // Interpolate current values toward target coordinates
        const nextX = prev.x + (prev.targetX - prev.x) * lerpFactor;
        const nextY = prev.y + (prev.targetY - prev.y) * lerpFactor;
        
        // Stop animation loop if difference is negligible to save CPU
        if (Math.abs(prev.x - prev.targetX) < 0.0001 && Math.abs(prev.y - prev.targetY) < 0.0001) {
          return prev;
        }

        return {
          ...prev,
          x: nextX,
          y: nextY,
        };
      });
      animationFrameId = requestAnimationFrame(updateParallax);
    };

    animationFrameId = requestAnimationFrame(updateParallax);
    return () => cancelAnimationFrame(animationFrameId);
  }, [lerpFactor]);

  return { x: mouse.x, y: mouse.y };
}

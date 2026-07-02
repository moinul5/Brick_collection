import React, { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const journeySteps = [
  {
    step: '01',
    label: 'Riverbed Clay',
    detail: 'Iron-rich earth is refined into a dense red body.',
  },
  {
    step: '02',
    label: 'Molded Form',
    detail: 'A 230 x 110 x 75 mm profile is pressed, dried, and edged by hand.',
  },
  {
    step: '03',
    label: 'Kiln Fired',
    detail: 'Heat locks in the oxide tone, pores, and fired-clay character.',
  },
];

const brickFacts = [
  ['Texture', 'porous clay grain'],
  ['Finish', 'natural red oxide'],
  ['Mark', 'engraved legacy crest'],
];

export default function Journey() {
  const sectionRef = useRef(null);

  useLayoutEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const ctx = gsap.context(() => {
      const revealItems = gsap.utils.toArray('.journey-reveal', section);
      const lines = gsap.utils.toArray('.journey-line', section);
      const meters = gsap.utils.toArray('.journey-meter-fill', section);

      if (reduceMotion) {
        gsap.set([...revealItems, ...lines, ...meters], { clearProps: 'all' });
        return;
      }

      gsap.set(revealItems, { opacity: 0, y: 26 });
      gsap.set(lines, { scaleX: 0, transformOrigin: 'left center' });
      gsap.set(meters, { scaleX: 0, transformOrigin: 'left center' });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: 'top 68%',
          end: 'center 42%',
          scrub: 0.8,
        },
      });

      tl.to(revealItems, {
        opacity: 1,
        y: 0,
        duration: 0.8,
        stagger: 0.08,
        ease: 'power2.out',
      })
        .to(lines, {
          scaleX: 1,
          duration: 0.7,
          stagger: 0.08,
          ease: 'power2.out',
        }, 0.15)
        .to(meters, {
          scaleX: 1,
          duration: 0.7,
          stagger: 0.08,
          ease: 'power2.out',
        }, 0.25);
    }, section);

    return () => ctx.revert();
  }, []);

  return (
    <section 
      ref={sectionRef}
      id="journey" 
      className="journey-section min-h-screen bg-transparent border-t border-white/5 relative z-10 px-6 py-28 pointer-events-none"
    >
      <div className="mx-auto grid min-h-[calc(100vh-14rem)] w-full max-w-7xl grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-6">
        <div className="journey-reveal text-center lg:col-span-12 lg:self-start">
          <span className="font-sans text-[10px] uppercase tracking-[0.4em] text-luxury-gold mb-3 block">
            Chapter 01
          </span>
          <h2 className="font-serif text-3xl md:text-4xl text-white mb-4">
            The Brick's Journey
          </h2>
          <p className="font-sans text-xs md:text-sm text-text-secondary/65 max-w-xl mx-auto leading-relaxed">
            One red brick carries the story from raw clay to fired heirloom.
          </p>
        </div>

        <div className="lg:col-span-4 lg:self-center">
          <div className="space-y-4">
            {journeySteps.map(({ step, label, detail }) => (
              <div key={step} className="journey-reveal border border-white/10 bg-[#090909]/55 backdrop-blur-md rounded-md p-4 text-left">
                <div className="flex items-start gap-4">
                  <span className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-md border border-luxury-gold/35 bg-luxury-gold/10 font-sans text-[10px] font-bold tracking-[0.2em] text-luxury-gold">
                    {step}
                  </span>
                  <div>
                    <h3 className="font-sans text-[10px] uppercase tracking-[0.25em] text-white font-bold">
                      {label}
                    </h3>
                    <p className="mt-2 font-sans text-[11px] leading-relaxed text-text-secondary/65">
                      {detail}
                    </p>
                  </div>
                </div>
                <div className="journey-line mt-4 h-px w-full bg-gradient-to-r from-luxury-gold/70 via-luxury-gold/20 to-transparent" />
              </div>
            ))}
          </div>
        </div>

        <div className="hidden min-h-[40vh] lg:col-span-4 lg:block" aria-hidden="true">
          <div className="journey-reveal relative mx-auto h-full min-h-[420px] max-w-[320px]">
            <div className="absolute left-1/2 top-1/2 h-56 w-56 -translate-x-1/2 -translate-y-1/2 rounded-full border border-luxury-gold/15" />
            <div className="absolute left-1/2 top-1/2 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/5" />
            <div className="absolute left-1/2 top-[14%] h-[72%] w-px -translate-x-1/2 bg-gradient-to-b from-transparent via-luxury-gold/25 to-transparent" />
          </div>
        </div>

        <div className="lg:col-span-4 lg:self-center">
          <div className="journey-reveal border border-luxury-gold/20 bg-[#090909]/60 backdrop-blur-md rounded-md p-5 text-left">
            <span className="font-sans text-[9px] uppercase tracking-[0.3em] text-luxury-gold/80 font-bold">
              Brick Data
            </span>
            <div className="mt-5 space-y-4">
              {brickFacts.map(([label, value]) => (
                <div key={label}>
                  <div className="mb-2 flex items-center justify-between gap-4">
                    <span className="font-sans text-[10px] uppercase tracking-[0.22em] text-white/85 font-bold">
                      {label}
                    </span>
                    <span className="font-sans text-[11px] text-text-secondary/65">
                      {value}
                    </span>
                  </div>
                  <div className="h-1 overflow-hidden rounded-full bg-white/8">
                    <div className="journey-meter-fill h-full w-full rounded-full bg-gradient-to-r from-deep-clay via-terracotta to-luxury-gold" />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="journey-reveal mt-4 grid grid-cols-3 gap-3 text-center">
            <div className="rounded-md border border-white/10 bg-[#090909]/50 p-3 backdrop-blur-md">
              <strong className="block font-serif text-xl text-white">3</strong>
              <span className="font-sans text-[8px] uppercase tracking-[0.22em] text-text-secondary/60">stages</span>
            </div>
            <div className="rounded-md border border-white/10 bg-[#090909]/50 p-3 backdrop-blur-md">
              <strong className="block font-serif text-xl text-white">1</strong>
              <span className="font-sans text-[8px] uppercase tracking-[0.22em] text-text-secondary/60">brick</span>
            </div>
            <div className="rounded-md border border-white/10 bg-[#090909]/50 p-3 backdrop-blur-md">
              <strong className="block font-serif text-xl text-white">ID</strong>
              <span className="font-sans text-[8px] uppercase tracking-[0.22em] text-text-secondary/60">marked</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

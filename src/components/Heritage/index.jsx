'use client';

import React, { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const heritageBricks = [
  {
    image: '/heritage/heritage-brick-01.png',
    title: 'Floral Relief Brick',
    kicker: 'Hand-Carved Ornament',
    detail: 'Dense red clay carries ornamental panels inspired by Bengal temple craft.',
  },
  {
    image: '/heritage/heritage-brick-02.png',
    title: 'River Village Brick',
    kicker: 'Delta Memory',
    detail: 'Boat, river, and homestead motifs preserve the daily life of Bengal clay country.',
  },
  {
    image: '/heritage/heritage-brick-03.png',
    title: 'Temple Heritage Brick',
    kicker: 'Architectural Archive',
    detail: 'A fired-clay scene combines river travel, palms, and shrine architecture in one relief.',
  },
];

export default function Heritage() {
  const sectionRef = useRef(null);
  const viewportRef = useRef(null);
  const trackRef = useRef(null);
  const progressRef = useRef(null);

  useLayoutEffect(() => {
    const section = sectionRef.current;
    const viewport = viewportRef.current;
    const track = trackRef.current;
    const progress = progressRef.current;

    if (!section || !viewport || !track || !progress) return;

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const ctx = gsap.context(() => {
      const cards = gsap.utils.toArray('.heritage-card', section);
      const details = gsap.utils.toArray('.heritage-detail', section);
      const headerItems = gsap.utils.toArray('.heritage-header-item', section);

      const getTrackDistance = () => {
        return Math.max(0, track.scrollWidth - viewport.offsetWidth);
      };

      if (reduceMotion) {
        gsap.set(track, { x: 0 });
        gsap.set([...cards, ...details, ...headerItems], {
          opacity: 1,
          y: 0,
          scale: 1,
        });
        gsap.set(progress, {
          scaleX: 1,
          transformOrigin: 'left center',
        });
        return;
      }

      gsap.set(track, { x: 0 });
      gsap.set(headerItems, { opacity: 0, y: 0 });
      gsap.set(cards, { opacity: 0, y: 0, scale: 0.96 });
      gsap.set(details, { opacity: 0, y: 0 });
      gsap.set(progress, {
        scaleX: 0,
        transformOrigin: 'left center',
      });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: () => `+=${Math.max(1, getTrackDistance())}`,
          scrub: 0.9,
          pin: true,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      });

      tl.to(
        headerItems,
        {
          opacity: 1,
          duration: 0.2,
          stagger: 0.06,
          ease: 'power2.out',
        },
        0
      )
        .to(
          track,
          {
            x: () => -getTrackDistance(),
            duration: 1,
            ease: 'none',
          },
          0
        )
        .to(
          progress,
          {
            scaleX: 1,
            duration: 1,
            ease: 'none',
          },
          0
        )
        .to(
          cards[0],
          {
            opacity: 1,
            scale: 1,
            duration: 0.28,
            ease: 'power2.out',
          },
          0
        )
        .to(
          details[0],
          {
            opacity: 1,
            duration: 0.22,
            ease: 'power2.out',
          },
          0.05
        )
        .to(
          cards[1],
          {
            opacity: 1,
            scale: 1,
            duration: 0.28,
            ease: 'power2.out',
          },
          0.3
        )
        .to(
          details[1],
          {
            opacity: 1,
            duration: 0.22,
            ease: 'power2.out',
          },
          0.36
        )
        .to(
          cards[2],
          {
            opacity: 1,
            scale: 1,
            duration: 0.28,
            ease: 'power2.out',
          },
          0.62
        )
        .to(
          details[2],
          {
            opacity: 1,
            duration: 0.22,
            ease: 'power2.out',
          },
          0.68
        );
    }, section);

    const refreshScrollTrigger = () => {
      ScrollTrigger.refresh();
    };

    window.addEventListener('load', refreshScrollTrigger);
    window.addEventListener('resize', refreshScrollTrigger);

    return () => {
      window.removeEventListener('load', refreshScrollTrigger);
      window.removeEventListener('resize', refreshScrollTrigger);
      ctx.revert();
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      id="heritage"
      className="relative z-10 min-h-screen border-t border-white/5 bg-transparent"
    >
      <div className="flex h-screen flex-col justify-start overflow-hidden pt-24 pb-8 md:pt-28 md:pb-10">
        <div className="heritage-header mx-auto w-full max-w-7xl px-6 md:px-12 lg:px-16">
          <span className="heritage-header-item mb-3 block font-sans text-[10px] uppercase tracking-[0.4em] text-luxury-gold">
            Chapter 02
          </span>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-6">
              <h2 className="heritage-header-item font-serif text-3xl leading-tight text-white md:text-5xl">
                Bengal Clay Heritage
              </h2>
            </div>

            <p className="heritage-header-item max-w-xl font-sans text-xs leading-relaxed text-text-secondary/65 md:text-sm lg:col-span-5 lg:col-start-8">
              Three sculpted red-clay bricks unfold as a horizontal archive of river life, ornament, and temple craft.
            </p>
          </div>
        </div>

        <div className="heritage-progress mt-7 h-px w-full bg-white/10">
          <div
            ref={progressRef}
            className="h-px w-full origin-left scale-x-0 bg-gradient-to-r from-luxury-gold via-terracotta to-transparent"
          />
        </div>

        <div ref={viewportRef} className="mt-6 w-screen overflow-hidden">
          <div
            ref={trackRef}
            className="heritage-track flex w-max items-stretch gap-5 pl-6 pr-6 md:gap-7 md:pl-12 md:pr-12 lg:gap-9 lg:pl-[max(4rem,calc((100vw-80rem)/2+4rem))] lg:pr-[max(4rem,calc((100vw-80rem)/2+4rem))]"
          >
            {heritageBricks.map(({ image, title, kicker, detail }, index) => (
              <article
                key={title}
                className="heritage-card relative w-[84vw] max-w-[920px] flex-shrink-0 overflow-hidden rounded-md border border-white/10 bg-[#090909]/70 shadow-2xl shadow-black/35 md:w-[74vw] lg:w-[62vw] xl:w-[56vw]"
              >
                <div className="relative aspect-[16/10] min-h-[300px] overflow-hidden md:min-h-[420px]">
                  <img
                    src={image}
                    alt={title}
                    className="h-full w-full object-cover"
                    loading={index === 0 ? 'eager' : 'lazy'}
                    decoding="async"
                  />

                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent" />

                  <div className="absolute inset-x-0 bottom-0 p-5 md:p-7">
                    <div className="heritage-detail max-w-xl">
                      <span className="font-sans text-[9px] font-bold uppercase tracking-[0.3em] text-luxury-gold">
                        {kicker}
                      </span>

                      <h3 className="mt-2 font-serif text-2xl leading-tight text-white md:text-4xl">
                        {title}
                      </h3>

                      <p className="mt-3 max-w-md font-sans text-xs leading-relaxed text-text-secondary/75 md:text-sm">
                        {detail}
                      </p>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
import React, { useEffect, useMemo, useRef, useState } from 'react';

function sanitizeName(value) {
  return value
    .replace(/[^a-zA-Z\s]/g, '')
    .replace(/\s+/g, ' ')
    .slice(0, 20)
    .toUpperCase();
}

export default function Personalize({
  legacyName,
  setLegacyName,
  legacyCreated,
  setLegacyCreated,
}) {
  const [isEngraving, setIsEngraving] = useState(false);
  const [isPressing, setIsPressing] = useState(false);
  const engravingTimer = useRef(null);

  const particles = useMemo(() => (
    Array.from({ length: 16 }, (_, index) => ({
      left: 8 + ((index * 17) % 84),
      delay: (index % 6) * 0.12,
      size: 3 + (index % 4),
      drift: index % 2 === 0 ? -1 : 1,
    }))
  ), []);

  const trimmedName = legacyName.trim();
  const canCraft = trimmedName.length > 0;

  useEffect(() => () => clearTimeout(engravingTimer.current), []);

  const handleNameChange = (event) => {
    const nextName = sanitizeName(event.target.value);
    setLegacyName(nextName);
    setLegacyCreated(false);
    setIsEngraving(Boolean(nextName));
    clearTimeout(engravingTimer.current);
    engravingTimer.current = setTimeout(() => setIsEngraving(false), 900);
  };

  const handleCraft = () => {
    if (!canCraft) return;
    setIsPressing(true);
    setIsEngraving(true);
    setLegacyCreated(true);
    window.setTimeout(() => setIsPressing(false), 180);
    clearTimeout(engravingTimer.current);
    engravingTimer.current = setTimeout(() => setIsEngraving(false), 1400);
  };

  return (
    <section
      id="craftsmanship"
      className="relative z-10 min-h-screen overflow-hidden border-t border-white/5 bg-[#090909]/70 px-6 py-20 pointer-events-auto md:px-12 lg:px-16"
    >
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute left-[12%] top-[8%] h-72 w-72 rounded-full bg-luxury-gold/10 blur-[120px]" />
        <div className="absolute left-[20%] bottom-[4%] h-52 w-[36rem] rounded-full bg-white/5 blur-[90px]" />
        <div className={`legacy-gold-burst ${isEngraving || legacyCreated ? 'opacity-100' : 'opacity-0'}`} />
        {(isEngraving || legacyCreated) && particles.map((particle, index) => (
          <span
            key={index}
            className={index % 3 === 0 ? 'legacy-fragment' : 'legacy-dust'}
            style={{
              left: `${particle.left}%`,
              animationDelay: `${particle.delay}s`,
              width: `${particle.size}px`,
              height: `${particle.size}px`,
              '--legacy-drift': particle.drift,
            }}
          />
        ))}
      </div>

      <div className="mx-auto grid min-h-[calc(100vh-10rem)] max-w-7xl grid-cols-1 items-center gap-10 lg:grid-cols-[55fr_45fr]">
        <div className="relative min-h-[42vh] lg:min-h-[70vh]" aria-hidden="true">
          <div className="absolute bottom-[8%] left-1/2 h-16 w-[72%] -translate-x-1/2 rounded-full bg-black/70 blur-2xl" />
          <div className="absolute bottom-[12%] left-1/2 h-px w-[62%] -translate-x-1/2 bg-gradient-to-r from-transparent via-luxury-gold/35 to-transparent" />
        </div>

        <div className="relative">
          <div className="rounded-md border border-luxury-gold/20 bg-[#101010]/78 p-5 shadow-2xl shadow-black/50 backdrop-blur-xl md:p-7 lg:p-8">
            <span className="mb-4 inline-flex items-center rounded-md border border-luxury-gold/35 bg-luxury-gold/10 px-3.5 py-1.5 font-sans text-[9px] font-bold uppercase tracking-[0.28em] text-luxury-gold">
              Personal Edition
            </span>

            <h2 className="font-serif text-3xl leading-tight text-white md:text-5xl">
              Create Your Own Legacy
            </h2>

            <p className="mt-4 max-w-md font-sans text-sm leading-relaxed text-text-secondary/70">
              Transform an ordinary brick into something truly personal.
            </p>
            <p className="mt-2 max-w-md font-sans text-sm leading-relaxed text-text-secondary/70">
              Enter your name below and watch it become permanently engraved into the brick.
            </p>

            <div className="mt-8">
              <label className="sr-only" htmlFor="legacy-name">Enter your name</label>
              <div className={`rounded-md border bg-black/40 p-[1px] transition duration-300 ${isEngraving ? 'border-luxury-gold shadow-[0_0_30px_rgba(200,165,74,0.22)]' : 'border-luxury-gold/35'}`}>
                <input
                  id="legacy-name"
                  value={legacyName}
                  onChange={handleNameChange}
                  maxLength={20}
                  placeholder="Enter your name..."
                  className="legacy-input w-full rounded-md bg-[#090909]/80 px-5 py-4 font-sans text-lg font-semibold uppercase tracking-[0.16em] text-white outline-none caret-luxury-gold placeholder:text-text-secondary/35"
                />
              </div>
              <p className="mt-3 font-sans text-[10px] uppercase tracking-[0.22em] text-text-secondary/55">
                Maximum 20 characters. Only letters and spaces.
              </p>
            </div>

            <button
              type="button"
              disabled={!canCraft}
              onClick={handleCraft}
              className={`mt-7 inline-flex w-full items-center justify-center rounded-md bg-gradient-to-r from-luxury-gold to-dark-gold px-7 py-4 font-sans text-xs font-bold uppercase tracking-[0.24em] text-black shadow-lg shadow-luxury-gold/10 transition duration-300 hover:-translate-y-0.5 hover:shadow-luxury-gold/30 hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-45 disabled:hover:translate-y-0 ${isPressing ? 'translate-y-0 scale-[0.985]' : ''}`}
            >
              Craft My Legacy
            </button>

            <div className={`mt-6 overflow-hidden transition-all duration-500 ${legacyCreated ? 'max-h-80 opacity-100' : 'max-h-0 opacity-0'}`}>
              <div className="rounded-md border border-luxury-gold/25 bg-luxury-gold/[0.06] p-5">
                <p className="font-sans text-xs font-bold uppercase tracking-[0.24em] text-luxury-gold">
                  ✓ Your Legacy Has Been Created
                </p>
                <div className="mt-5 rounded-md border border-white/10 bg-black/35 p-5">
                  <span className="font-sans text-[9px] font-bold uppercase tracking-[0.28em] text-text-secondary/60">
                    Luxury Certificate
                  </span>
                  <dl className="mt-4 space-y-3 font-sans text-sm">
                    <div className="flex items-center justify-between gap-4 border-b border-white/10 pb-3">
                      <dt className="text-text-secondary/55">Designed for</dt>
                      <dd className="text-right font-bold tracking-[0.16em] text-white">{trimmedName}</dd>
                    </div>
                    <div className="flex items-center justify-between gap-4 border-b border-white/10 pb-3">
                      <dt className="text-text-secondary/55">Collection</dt>
                      <dd className="text-right text-white">Premium Clay Collection</dd>
                    </div>
                    <div className="flex items-center justify-between gap-4">
                      <dt className="text-text-secondary/55">Certificate No.</dt>
                      <dd className="text-right font-bold text-luxury-gold">BRICKE-00001</dd>
                    </div>
                  </dl>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

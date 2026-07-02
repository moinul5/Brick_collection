import React from 'react';

export default function Reviews() {
  return (
    <section 
      id="reviews" 
      className="min-h-screen bg-transparent flex flex-col items-center justify-center border-t border-white/5 relative z-10 px-6 text-center"
    >
      <div className="max-w-2xl">
        <span className="font-sans text-[10px] uppercase tracking-[0.4em] text-luxury-gold mb-3 block">
          Endorsements
        </span>
        <h2 className="font-serif text-3xl md:text-4xl text-white mb-4">
          Patron Appraisals
        </h2>
        <p className="font-sans text-xs md:text-sm text-text-secondary/60 max-w-md mx-auto leading-relaxed">
          Read curated reviews from international architects, legacy historians, and art curators. Coming soon.
        </p>
      </div>
    </section>
  );
}

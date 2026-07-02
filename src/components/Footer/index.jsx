import React from 'react';

export default function Footer() {
  return (
    <footer className="bg-transparent border-t border-white/5 relative z-10 py-16 px-6">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-8">
        <div className="font-serif text-xl tracking-[0.3em] font-bold text-white">
          BRICKÉ
        </div>
        <div className="font-sans text-[10px] text-text-secondary/40 uppercase tracking-widest">
          © {new Date().getFullYear()} BRICKÉ. All rights reserved. Crafted as a legacy.
        </div>
      </div>
    </footer>
  );
}

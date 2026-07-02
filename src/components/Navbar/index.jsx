import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { FiShoppingBag, FiMenu, FiX } from 'react-icons/fi';

export default function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [activeLink, setActiveLink] = useState('#home');

  const navLinks = useMemo(() => [
    { label: 'Home', href: '#home' },
    { label: 'Journey', href: '#journey' },
    { label: 'Heritage', href: '#heritage' },
    { label: 'Reviews', href: '#reviews' },
    { label: 'Legacy', href: '#craftsmanship' },
  ], []);

  // Monitor scrolling to toggle transparent-to-glass navbar header states
  useEffect(() => {
    const handleScroll = () => {
      const scrollPosition = window.scrollY;
      setIsScrolled(scrollPosition > 40);

      const currentLink = [...navLinks].reverse().find((link) => {
        const section = document.querySelector(link.href);
        if (!section) return false;

        const sectionTop = section.getBoundingClientRect().top + scrollPosition;
        return scrollPosition >= sectionTop - 180;
      });

      setActiveLink(currentLink?.href ?? '#home');
    };

    window.addEventListener('scroll', handleScroll);
    handleScroll();

    return () => window.removeEventListener('scroll', handleScroll);
  }, [navLinks]);

  const handleAnchorClick = useCallback((event, href) => {
    const section = document.querySelector(href);
    if (!section) return;

    event.preventDefault();
    setActiveLink(href);
    setIsMobileMenuOpen(false);
    section.scrollIntoView({ behavior: 'smooth', block: 'start' });
    window.history.replaceState(null, '', href);
  }, []);

  return (
    <>
      <header
        className={`fixed top-0 left-0 w-full z-50 transition-all duration-500 ease-out ${
          isScrolled
            ? 'py-3.5 bg-bg-primary/85 backdrop-blur-lg border-b border-white/5 shadow-xl shadow-[#000000]/60'
            : 'py-6 bg-transparent border-b border-transparent'
        }`}
      >
        <div className="max-w-7xl mx-auto px-6 md:px-12 lg:px-16 flex items-center justify-between">
          
          {/* Mockup Logo: Crown sitting on bricks + Brand name */}
          <a href="#home" onClick={(event) => handleAnchorClick(event, '#home')} className="flex items-center group">
            {/* SVG Crown on Brick outline */}
            <svg 
              className="w-7 h-7 text-luxury-gold mr-3 transition-transform duration-300 group-hover:scale-105" 
              viewBox="0 0 100 100" 
              fill="none" 
              stroke="currentColor" 
              strokeWidth="3.5"
            >
              {/* Crown */}
              <path 
                d="M32 40 L26 22 L40 30 L50 16 L60 30 L74 22 L68 40 Z" 
                fill="currentColor" 
                stroke="none" 
              />
              <line x1="28" y1="43" x2="72" y2="43" strokeWidth="2.5" />
              {/* Brick 1 (Top) */}
              <rect x="40" y="49" width="20" height="10" />
              {/* Bricks 2 (Middle) */}
              <rect x="29" y="60" width="20" height="10" />
              <rect x="51" y="60" width="20" height="10" />
              {/* Bricks 3 (Bottom) */}
              <rect x="18" y="71" width="20" height="10" />
              <rect x="40" y="71" width="20" height="10" />
              <rect x="62" y="71" width="20" height="10" />
            </svg>
            <div className="flex flex-col text-left">
              <span className="font-serif text-sm tracking-[0.25em] font-bold text-white leading-tight">
                BRICKÉ
              </span>
              <span className="font-sans text-[7px] tracking-[0.45em] text-luxury-gold font-bold uppercase leading-none mt-0.5">
                COLLECTION
              </span>
            </div>
          </a>

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center space-x-9">
            {navLinks.map((link) => (
              <a
                key={link.label}
                href={link.href}
                onClick={(event) => handleAnchorClick(event, link.href)}
                className={`font-sans text-[10px] uppercase tracking-[0.2em] transition-colors duration-300 relative py-2 ${
                  activeLink === link.href
                    ? 'text-luxury-gold font-semibold'
                    : 'text-text-secondary/80 hover:text-luxury-gold'
                }`}
              >
                {link.label}
                {/* Underline indicators for active / hovers */}
                {activeLink === link.href ? (
                  <>
                    <span className="absolute bottom-[-2px] left-0 w-full h-[1px] bg-luxury-gold" />
                    <span className="absolute bottom-[-6px] left-1/2 -translate-x-1/2 w-1 h-1 bg-luxury-gold rounded-full" />
                  </>
                ) : (
                  <span className="absolute bottom-[-2px] left-0 w-full h-[1px] bg-luxury-gold scale-x-0 hover:scale-x-100 transition-transform origin-center duration-300" />
                )}
              </a>
            ))}
          </nav>

          {/* Desktop CTA */}
          <div className="hidden md:block">
            <a
              href="#craftsmanship"
              onClick={(event) => handleAnchorClick(event, '#craftsmanship')}
              className="group flex items-center space-x-2.5 px-5 py-2.5 rounded-md border border-luxury-gold/50 font-sans text-[10px] uppercase tracking-[0.2em] text-white hover:text-black hover:bg-luxury-gold hover:border-luxury-gold transition-all duration-300 hover:shadow-[0_0_15px_rgba(200,165,74,0.35)] transform hover:-translate-y-0.5"
            >
              <span>Craft Yours</span>
              <FiShoppingBag size={12} className="text-luxury-gold group-hover:text-black transition-colors duration-300" />
            </a>
          </div>

          {/* Mobile menu toggle */}
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="lg:hidden text-white hover:text-luxury-gold transition-colors duration-300 focus:outline-none p-1.5"
            aria-label="Toggle Menu"
          >
            {isMobileMenuOpen ? <FiX size={20} /> : <FiMenu size={20} />}
          </button>
        </div>
      </header>

      {/* Mobile Menu Drawer */}
      <div
        className={`fixed inset-0 z-40 bg-bg-primary/95 backdrop-blur-xl lg:hidden transition-all duration-500 ease-in-out ${
          isMobileMenuOpen
            ? 'opacity-100 pointer-events-auto translate-y-0'
            : 'opacity-0 pointer-events-none -translate-y-5'
        }`}
      >
        <div className="h-full flex flex-col justify-center items-center px-6">
          <nav className="flex flex-col space-y-7 text-center mb-10">
            {navLinks.map((link) => (
              <a
                key={link.label}
                href={link.href}
                onClick={(event) => handleAnchorClick(event, link.href)}
                className={`font-serif text-xl tracking-widest transition-colors duration-300 ${
                  activeLink === link.href ? 'text-luxury-gold' : 'text-text-secondary hover:text-luxury-gold'
                }`}
              >
                {link.label}
              </a>
            ))}
          </nav>

          <a
            href="#craftsmanship"
            onClick={(event) => handleAnchorClick(event, '#craftsmanship')}
            className="flex items-center space-x-2 px-8 py-3 rounded-full border border-luxury-gold font-sans text-xs uppercase tracking-[0.2em] text-white hover:text-black hover:bg-luxury-gold transition-all duration-300"
          >
            <span>Craft Yours</span>
            <FiShoppingBag size={14} className="text-luxury-gold" />
          </a>
        </div>
      </div>
    </>
  );
}

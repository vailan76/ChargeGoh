'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Zap, Menu, X, ArrowRight, User } from 'lucide-react';
import { Button } from '../ui/Button';
import { useEV } from '@/lib/context/ev-context';

export const Navbar: React.FC = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { user } = useEV();

  return (
    <header className="sticky top-0 z-40 w-full border-b border-white/10 bg-[#070709]/80 backdrop-blur-xl transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="w-10 h-10 rounded-xl bg-[#00FF66] flex items-center justify-center text-[#070709] shadow-[0_0_20px_rgba(0,255,102,0.4)] group-hover:scale-105 transition-transform duration-200">
            <Zap className="w-6 h-6 fill-current stroke-[2.5]" />
          </div>
          <div className="flex flex-col">
            <span className="text-xl font-bold tracking-tight text-white flex items-center gap-1">
              Charge<span className="text-[#00FF66]">Goh</span>
            </span>
            <span className="text-[10px] text-gray-400 -mt-1 font-mono tracking-wider uppercase">EV Companion</span>
          </div>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-gray-300">
          <Link href="/" className="hover:text-[#00FF66] transition-colors">
            Home
          </Link>
          <Link href="#how-it-works" className="hover:text-[#00FF66] transition-colors">
            How It Works
          </Link>
          <Link href="#features" className="hover:text-[#00FF66] transition-colors">
            Features
          </Link>
          <Link href="#compatibility" className="hover:text-[#00FF66] transition-colors">
            Compatibility
          </Link>
        </nav>

        {/* CTA Actions */}
        <div className="hidden md:flex items-center gap-4">
          {user?.hasCompletedOnboarding ? (
            <Link href="/dashboard">
              <Button variant="neon" size="md" rightIcon={<ArrowRight className="w-4 h-4" />}>
                Go to Dashboard
              </Button>
            </Link>
          ) : (
            <>
              <Link href="/login">
                <Button variant="ghost" size="md">
                  Login
                </Button>
              </Link>
              <Link href="/signup">
                <Button variant="neon" size="md" rightIcon={<ArrowRight className="w-4 h-4" />}>
                  Get Started
                </Button>
              </Link>
            </>
          )}
        </div>

        {/* Mobile menu button */}
        <div className="md:hidden flex items-center gap-2">
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 rounded-xl text-gray-300 hover:text-white hover:bg-white/10"
            aria-label="Toggle Menu"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-[#0D0D12] border-b border-white/10 px-4 pt-3 pb-6 space-y-3 animate-in slide-in-from-top duration-200">
          <nav className="flex flex-col space-y-3 text-base font-medium text-gray-300">
            <Link
              href="/"
              onClick={() => setMobileMenuOpen(false)}
              className="px-3 py-2 rounded-lg hover:bg-white/5 hover:text-[#00FF66]"
            >
              Home
            </Link>
            <Link
              href="#how-it-works"
              onClick={() => setMobileMenuOpen(false)}
              className="px-3 py-2 rounded-lg hover:bg-white/5 hover:text-[#00FF66]"
            >
              How It Works
            </Link>
            <Link
              href="#features"
              onClick={() => setMobileMenuOpen(false)}
              className="px-3 py-2 rounded-lg hover:bg-white/5 hover:text-[#00FF66]"
            >
              Features
            </Link>
            <Link
              href="#compatibility"
              onClick={() => setMobileMenuOpen(false)}
              className="px-3 py-2 rounded-lg hover:bg-white/5 hover:text-[#00FF66]"
            >
              Compatibility
            </Link>
          </nav>

          <div className="pt-4 border-t border-white/10 flex flex-col gap-2.5">
            {user?.hasCompletedOnboarding ? (
              <Link href="/dashboard" onClick={() => setMobileMenuOpen(false)}>
                <Button variant="neon" size="md" className="w-full" rightIcon={<ArrowRight className="w-4 h-4" />}>
                  Go to Dashboard
                </Button>
              </Link>
            ) : (
              <>
                <Link href="/login" onClick={() => setMobileMenuOpen(false)}>
                  <Button variant="glass" size="md" className="w-full">
                    Login
                  </Button>
                </Link>
                <Link href="/signup" onClick={() => setMobileMenuOpen(false)}>
                  <Button variant="neon" size="md" className="w-full" rightIcon={<ArrowRight className="w-4 h-4" />}>
                    Get Started
                  </Button>
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
};

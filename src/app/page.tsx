'use client';

import React from 'react';
import { Navbar } from '@/components/landing/Navbar';
import { Hero } from '@/components/landing/Hero';
import { FeatureCards } from '@/components/landing/FeatureCards';
import { HowItWorks } from '@/components/landing/HowItWorks';
import { CoreFeaturesGrid } from '@/components/landing/CoreFeaturesGrid';
import { CompatibilityDemo } from '@/components/landing/CompatibilityDemo';
import { AdaptiveLearningIntro } from '@/components/landing/AdaptiveLearningIntro';
import { FinalCta } from '@/components/landing/FinalCta';
import { Footer } from '@/components/landing/Footer';

export default function HomePage() {
  return (
    <div className="min-h-screen bg-[#070709] text-white flex flex-col selection:bg-[#00FF66] selection:text-[#070709]">
      <Navbar />
      <main className="flex-1">
        <Hero />
        <FeatureCards />
        <HowItWorks />
        <CoreFeaturesGrid />
        <CompatibilityDemo />
        <AdaptiveLearningIntro />
        <FinalCta />
      </main>
      <Footer />
    </div>
  );
}

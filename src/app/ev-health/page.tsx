'use client';

import React from 'react';
import EVHealthPage from '../dashboard/health/page';

export default function StandaloneEVHealth() {
  return (
    <div className="min-h-screen bg-[#070709] px-4 sm:px-6 lg:px-8 py-8">
      <div className="max-w-7xl mx-auto">
        <EVHealthPage />
      </div>
    </div>
  );
}

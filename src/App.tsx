/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { AppProvider } from './context/AppContext';
import { TouristPortal } from './components/TouristPortal';
import { AdminDashboard } from './components/AdminDashboard';
import { 
  Compass, 
  Smartphone, 
  LayoutDashboard, 
  Layers, 
  Sparkles, 
  Info,
  ExternalLink,
  HelpCircle,
  TrendingUp
} from 'lucide-react';

// Import Sipalay beach hero from asset path (with high-quality Unsplash fallback)
const SIPALAY_HERO = "https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=1200&q=80";
const GENERATED_IMAGE_PATH = "/src/assets/images/sipalay_beach_hero_1783662052794.jpg";

export default function App() {
  // Viewing mode state: 'split' | 'tourist' | 'admin'
  const [viewMode, setViewMode] = useState<'split' | 'tourist' | 'admin'>('split');
  const [showSandboxHint, setShowSandboxHint] = useState(true);

  return (
    <AppProvider>
      <div className="min-h-screen bg-slate-900 flex flex-col font-sans antialiased text-gray-200">
        
        {/* TOP MULTI-VIEW BAR */}
        <header className="bg-slate-950 border-b border-slate-800 px-6 py-3 flex flex-col md:flex-row justify-between items-center gap-4 z-20 select-none">
          {/* Logo Brand */}
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-brand-600 flex items-center justify-center text-white shadow-md shadow-brand-900/30">
              <Compass className="w-5 h-5 text-white animate-spin-slow" />
            </div>
            <div className="text-left">
              <h1 className="text-md font-black tracking-wider text-white font-display">
                ECO<span className="text-brand-400">PASS</span>
              </h1>
              <span className="text-[9px] uppercase tracking-widest text-brand-300 block -mt-1 font-semibold">Sipalay City Sandbox</span>
            </div>
          </div>

          {/* Mode Selector Tabs */}
          <div className="flex items-center gap-1.5 bg-slate-900 p-1 rounded-2xl border border-slate-800">
            {/* Split view */}
            <button
              id="view-mode-split"
              onClick={() => setViewMode('split')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
                viewMode === 'split' 
                  ? 'bg-brand-500 text-white shadow-md' 
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Split Sandbox View</span>
              <span className="sm:hidden">Split</span>
            </button>

            {/* Tourist App Only */}
            <button
              id="view-mode-tourist"
              onClick={() => setViewMode('tourist')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
                viewMode === 'tourist' 
                  ? 'bg-brand-500 text-white shadow-md' 
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Tourist App Only</span>
              <span className="sm:hidden">Tourist</span>
            </button>

            {/* Admin Dashboard Only */}
            <button
              id="view-mode-admin"
              onClick={() => setViewMode('admin')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
                viewMode === 'admin' 
                  ? 'bg-brand-500 text-white shadow-md' 
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <LayoutDashboard className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Admin Dashboard Only</span>
              <span className="sm:hidden">Admin</span>
            </button>
          </div>

          {/* Sync status watermark */}
          <div className="hidden lg:flex items-center gap-2 text-xs text-brand-300 bg-brand-950/40 px-3 py-1.5 rounded-full border border-brand-500/20">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-brand-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-brand-500"></span>
            </span>
            <span className="font-mono text-[10px] uppercase tracking-wide font-semibold">Real-Time Data Sync Active</span>
          </div>
        </header>

        {/* WORKSPACE AREA */}
        <main className="flex-1 overflow-hidden relative flex flex-col">
          
          {/* INTERACTIVE SPLIT SANDBOX VIEW */}
          {viewMode === 'split' && (
            <div className="flex-1 flex flex-col xl:flex-row overflow-hidden relative">
              
              {/* Left Column: Handheld Mobile Emulation framed in nice background */}
              <div className="w-full xl:w-[460px] bg-slate-950 border-r border-slate-800 flex flex-col items-center justify-center p-6 relative overflow-y-auto">
                {/* Beach illustration details in background */}
                <div className="absolute inset-0 opacity-10 z-0 select-none pointer-events-none">
                  <img 
                    src={SIPALAY_HERO} 
                    alt="Sipalay Beach Background" 
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover blur-xs"
                  />
                </div>

                {/* Sandbox Info Banner */}
                {showSandboxHint && (
                  <div className="w-full max-w-[380px] bg-slate-900 border border-slate-800 rounded-2xl p-3.5 mb-4 text-left z-10 relative">
                    <button 
                      onClick={() => setShowSandboxHint(false)}
                      className="absolute top-2 right-2 text-slate-500 hover:text-white cursor-pointer"
                    >
                      ✕
                    </button>
                    <div className="flex gap-2.5 items-start">
                      <Sparkles className="w-4 h-4 text-brand-400 mt-0.5 flex-shrink-0" />
                      <div>
                        <span className="text-[11px] font-bold text-gray-200 block">Interactive Prototype Hub</span>
                        <p className="text-[10px] text-slate-400 font-normal leading-relaxed mt-0.5">
                          1. Register or check-in inside the <strong>Tourist App</strong>.<br />
                          2. Watch the stats, charts, registrations, and payment entries update <strong>immediately</strong> on the Admin Dashboard!
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Smartphone Viewport */}
                <div className="z-10 relative">
                  <TouristPortal 
                    bgImage={SIPALAY_HERO} 
                  />
                </div>
              </div>

              {/* Right Column: Full Admin Dashboard Console */}
              <div className="flex-1 bg-slate-900 flex flex-col overflow-hidden p-3 xl:p-6">
                <AdminDashboard />
              </div>

            </div>
          )}

          {/* TOURIST APP ONLY VIEW */}
          {viewMode === 'tourist' && (
            <div className="flex-1 bg-slate-950 flex flex-col items-center justify-center p-6 relative overflow-y-auto">
              {/* Immersive Background */}
              <div className="absolute inset-0 z-0 opacity-15">
                <img 
                  src={SIPALAY_HERO} 
                  alt="Sipalay Beach Background" 
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-slate-950"></div>
              </div>
              
              <div className="z-10 relative">
                <TouristPortal 
                  bgImage={SIPALAY_HERO} 
                />
              </div>
            </div>
          )}

          {/* ADMIN DASHBOARD ONLY VIEW */}
          {viewMode === 'admin' && (
            <div className="flex-1 bg-slate-900 flex flex-col overflow-hidden p-6">
              <AdminDashboard />
            </div>
          )}

        </main>

        {/* MUNICIPAL FOOTER DECLARATION */}
        <footer className="bg-slate-950 border-t border-slate-800/60 py-2.5 px-6 flex flex-col sm:flex-row justify-between items-center text-[10px] text-slate-500 select-none z-10">
          <p>© 2024 City of Sipalay Government. Environmental Protection & Preservation Division. All Rights Reserved.</p>
          <div className="flex gap-4 mt-1 sm:mt-0">
            <span className="hover:text-gray-300 transition cursor-pointer">Terms of Stewardship</span>
            <span className="hover:text-gray-300 transition cursor-pointer">Preservation Policy</span>
          </div>
        </footer>

      </div>
    </AppProvider>
  );
}

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { Tourist, VerificationLog, Destination } from '../types';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell,
  Legend
} from 'recharts';
import { 
  LayoutDashboard, 
  Users, 
  CreditCard, 
  FileText, 
  QrCode, 
  Compass, 
  Award, 
  Settings as SettingsIcon, 
  LogOut, 
  TrendingUp, 
  TrendingDown, 
  Search, 
  Filter, 
  CheckCircle, 
  XCircle, 
  Eye, 
  Download, 
  Printer, 
  RefreshCw,
  Zap,
  Star,
  DollarSign,
  ChevronRight,
  ShieldAlert,
  Sliders,
  Play
} from 'lucide-react';

export const AdminDashboard: React.FC = () => {
  const { 
    tourists, 
    verificationLogs, 
    destinations, 
    verifyPass, 
    addMockDataPoint,
    updateDestinationRating 
  } = useApp();

  // Active Screen Tab: 'overview' | 'registrations' | 'payments' | 'verifications' | 'destinations' | 'ranking' | 'reports' | 'users' | 'settings'
  const [activeTab, setActiveTab] = useState<'overview' | 'registrations' | 'payments' | 'verifications' | 'destinations' | 'ranking' | 'reports' | 'users' | 'settings'>('overview');

  // Search & Filter state
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'domestic' | 'foreign'>('all');
  const [filterStatus, setFilterStatus] = useState<'all' | 'paid' | 'pending'>('all');
  const [selectedTouristPass, setSelectedTouristPass] = useState<Tourist | null>(null);

  // Destination rankings tab: 'visits' | 'revenue' | 'rating'
  const [rankingTab, setRankingTab] = useState<'visits' | 'revenue' | 'rating'>('visits');

  // Active Report Category
  const [selectedReport, setSelectedReport] = useState<'daily' | 'monthly' | 'destinations' | 'verifications'>('daily');

  // Settings State
  const [domesticFee, setDomesticFee] = useState(100);
  const [foreignFee, setForeignFee] = useState(200);
  const [companionsLimit, setCompanionsLimit] = useState(10);
  const [systemOnline, setSystemOnline] = useState(true);

  // Dynamic calculations based on state + historical offset
  const stats = useMemo(() => {
    // 1. Total Tourists = historical offset (1100) + sum of companions + 1 for all tourists
    const totalNewPax = tourists.reduce((acc, t) => acc + t.companionsCount + 1, 0);
    const totalTourists = 1220 + totalNewPax;

    // 2. Total Collections = historical offset (₱121,500.00) + sum of amountPaid
    const newCollections = tourists.reduce((acc, t) => acc + t.amountPaid, 0);
    const totalCollections = 123400 + newCollections;

    // 3. Total Visits = historical offset (2200) + sum of companions + 1 for all verified tourists
    const verifiedNewPax = tourists
      .filter(t => t.verificationStatus === 'verified')
      .reduce((acc, t) => acc + t.companionsCount + 1, 0);
    const totalVisits = 2345 + verifiedNewPax;

    return {
      totalTourists,
      totalCollections,
      totalVisits,
      activeDestinations: 15
    };
  }, [tourists]);

  // Destination Sorting based on interactive tabs
  const sortedDestinations = useMemo(() => {
    return [...destinations].sort((a, b) => {
      if (rankingTab === 'visits') return b.visits - a.visits;
      if (rankingTab === 'revenue') return b.revenue - a.revenue;
      return b.rating - a.rating;
    });
  }, [destinations, rankingTab]);

  // Registrations Filter
  const filteredTourists = useMemo(() => {
    return tourists.filter(t => {
      const matchesSearch = t.fullName.toLowerCase().includes(searchTerm.toLowerCase()) || 
                            t.id.toLowerCase().includes(searchTerm.toLowerCase()) || 
                            t.email.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesType = filterType === 'all' ? true : t.touristType === filterType;
      const matchesStatus = filterStatus === 'all' ? true : t.paymentStatus === filterStatus;
      return matchesSearch && matchesType && matchesStatus;
    });
  }, [tourists, searchTerm, filterType, filterStatus]);

  // QR Verification logs search & filter
  const [logSearch, setLogSearch] = useState('');
  const filteredLogs = useMemo(() => {
    return verificationLogs.filter(log => 
      log.touristName.toLowerCase().includes(logSearch.toLowerCase()) ||
      log.passId.toLowerCase().includes(logSearch.toLowerCase()) ||
      log.location.toLowerCase().includes(logSearch.toLowerCase())
    );
  }, [verificationLogs, logSearch]);

  // Payment logs filter
  const [paymentSearch, setPaymentSearch] = useState('');
  const [paymentMethodFilter, setPaymentMethodFilter] = useState<'all' | 'gcash' | 'maya' | 'bank' | 'cash'>('all');
  const filteredPayments = useMemo(() => {
    return tourists.filter(t => {
      const matchesSearch = t.fullName.toLowerCase().includes(paymentSearch.toLowerCase()) || 
                            t.id.toLowerCase().includes(paymentSearch.toLowerCase());
      const matchesMethod = paymentMethodFilter === 'all' ? true : t.paymentMethod === paymentMethodFilter;
      return matchesSearch && matchesMethod && t.paymentMethod !== null;
    });
  }, [tourists, paymentSearch, paymentMethodFilter]);

  // Simulated live chart data that gets incremented slightly when new registrations come in
  const chartData = useMemo(() => {
    // Basic Sipalay Arrivals daily log
    const baseArrivals = [
      { date: 'May 1', thisPeriod: 80, lastPeriod: 60 },
      { date: 'May 2', thisPeriod: 110, lastPeriod: 80 },
      { date: 'May 3', thisPeriod: 140, lastPeriod: 95 },
      { date: 'May 4', thisPeriod: 120, lastPeriod: 110 },
      { date: 'May 5', thisPeriod: 168, lastPeriod: 115 },
      { date: 'May 6', thisPeriod: 150, lastPeriod: 130 },
      { date: 'May 7', thisPeriod: 135, lastPeriod: 120 },
      { date: 'May 8', thisPeriod: 190, lastPeriod: 140 },
      { date: 'May 9', thisPeriod: 220, lastPeriod: 155 },
      { date: 'May 10', thisPeriod: 180, lastPeriod: 170 },
      { date: 'May 11', thisPeriod: 210, lastPeriod: 165 },
      { date: 'May 12', thisPeriod: 200, lastPeriod: 185 },
      { date: 'May 13', thisPeriod: 240, lastPeriod: 190 },
      { date: 'May 14', thisPeriod: 270, lastPeriod: 210 },
      { date: 'May 15', thisPeriod: 245, lastPeriod: 225 },
    ];

    // Distribute tourists across chart days for dynamic graph bump on new register!
    const updated = [...baseArrivals];
    tourists.forEach((t, i) => {
      if (t.paymentStatus === 'paid' && i < 5) {
        // Increment the last day (May 15) slightly based on new tourists
        updated[updated.length - 1].thisPeriod += (t.companionsCount + 1);
      }
    });
    return updated;
  }, [tourists]);

  // Quick action: approve cash payment
  const approveCashPayment = (touristId: string) => {
    const tourist = tourists.find(t => t.id === touristId);
    if (!tourist) return;
    
    // Process payment internally (we can trigger this by dispatching mock updates)
    tourist.paymentStatus = 'paid';
    tourist.amountPaid = (tourist.touristType === 'domestic' ? domesticFee : foreignFee) * (tourist.companionsCount + 1);
    tourist.paymentMethod = 'cash';
    
    // Save to trigger context re-render
    localStorage.setItem('ecopass_tourists', JSON.stringify(tourists));
    // Brief alert
    alert(`Cash environmental fee approved for ${tourist.fullName}. Pass ${tourist.id} is now ACTIVE!`);
    setActiveTab('payments');
  };

  return (
    <div className="flex-1 bg-slate-50 flex overflow-hidden h-full rounded-2xl border border-gray-200">
      
      {/* 1. LEFT SIDEBAR */}
      <div className="w-64 bg-brand-900 text-white flex flex-col justify-between select-none">
        <div>
          {/* Brand Logo & Name */}
          <div className="p-6 border-b border-brand-800 flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-white flex items-center justify-center text-brand-600 shadow-md">
              <Compass className="w-5 h-5 text-brand-600 animate-spin-slow" />
            </div>
            <div className="text-left">
              <h1 className="text-md font-extrabold tracking-wider font-display text-white">ECOPASS</h1>
              <p className="text-[9px] text-brand-200 uppercase tracking-widest font-semibold">ADMIN PANEL</p>
            </div>
          </div>

          {/* Nav Links */}
          <nav className="p-4 space-y-1">
            <button 
              id="sidebar-overview"
              onClick={() => setActiveTab('overview')}
              className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-semibold tracking-wide transition cursor-pointer text-left ${
                activeTab === 'overview' ? 'bg-brand-500 text-white shadow-sm' : 'text-brand-100 hover:bg-brand-800'
              }`}
            >
              <LayoutDashboard className="w-4 h-4" />
              <span>Dashboard Overview</span>
            </button>

            <button 
              id="sidebar-registrations"
              onClick={() => setActiveTab('registrations')}
              className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-semibold tracking-wide transition cursor-pointer text-left ${
                activeTab === 'registrations' ? 'bg-brand-500 text-white shadow-sm' : 'text-brand-100 hover:bg-brand-800'
              }`}
            >
              <Users className="w-4 h-4" />
              <span>Registrations</span>
            </button>

            <button 
              id="sidebar-payments"
              onClick={() => setActiveTab('payments')}
              className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-semibold tracking-wide transition cursor-pointer text-left ${
                activeTab === 'payments' ? 'bg-brand-500 text-white shadow-sm' : 'text-brand-100 hover:bg-brand-800'
              }`}
            >
              <CreditCard className="w-4 h-4" />
              <span>Payments Ledger</span>
            </button>

            <button 
              id="sidebar-verifications"
              onClick={() => setActiveTab('verifications')}
              className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-semibold tracking-wide transition cursor-pointer text-left ${
                activeTab === 'verifications' ? 'bg-brand-500 text-white shadow-sm' : 'text-brand-100 hover:bg-brand-800'
              }`}
            >
              <QrCode className="w-4 h-4" />
              <span>QR Verifications</span>
            </button>

            <button 
              id="sidebar-destinations"
              onClick={() => setActiveTab('destinations')}
              className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-semibold tracking-wide transition cursor-pointer text-left ${
                activeTab === 'destinations' ? 'bg-brand-500 text-white shadow-sm' : 'text-brand-100 hover:bg-brand-800'
              }`}
            >
              <Compass className="w-4 h-4" />
              <span>Destinations list</span>
            </button>

            <button 
              id="sidebar-ranking"
              onClick={() => setActiveTab('ranking')}
              className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-semibold tracking-wide transition cursor-pointer text-left ${
                activeTab === 'ranking' ? 'bg-brand-500 text-white shadow-sm' : 'text-brand-100 hover:bg-brand-800'
              }`}
            >
              <Award className="w-4 h-4" />
              <span>Ranking Report</span>
            </button>

            <button 
              id="sidebar-reports"
              onClick={() => setActiveTab('reports')}
              className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-semibold tracking-wide transition cursor-pointer text-left ${
                activeTab === 'reports' ? 'bg-brand-500 text-white shadow-sm' : 'text-brand-100 hover:bg-brand-800'
              }`}
            >
              <FileText className="w-4 h-4" />
              <span>Reports</span>
            </button>

            <button 
              id="sidebar-settings"
              onClick={() => setActiveTab('settings')}
              className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-semibold tracking-wide transition cursor-pointer text-left ${
                activeTab === 'settings' ? 'bg-brand-500 text-white shadow-sm' : 'text-brand-100 hover:bg-brand-800'
              }`}
            >
              <Sliders className="w-4 h-4" />
              <span>Settings</span>
            </button>
          </nav>
        </div>

        {/* Sidebar Footer Controls */}
        <div className="p-4 border-t border-brand-800 space-y-2">
          {/* Live simulator helper button */}
          <button 
            id="btn-simulate-traffic"
            onClick={addMockDataPoint}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 bg-brand-500 hover:bg-brand-600 text-white font-extrabold text-[10px] tracking-wider uppercase rounded-xl transition shadow active:scale-95 cursor-pointer"
          >
            <Play className="w-3 h-3 text-white fill-white animate-pulse" />
            <span>Simulate Visitor</span>
          </button>

          <div className="text-[10px] text-brand-300 flex items-center gap-1.5 px-2 font-normal">
            <span className={`w-2 h-2 rounded-full ${systemOnline ? 'bg-green-400' : 'bg-red-500'} inline-block`}></span>
            <span>Gateway System Live</span>
          </div>
        </div>
      </div>

      {/* 2. MAIN WORKSPACE */}
      <div className="flex-1 flex flex-col overflow-hidden bg-slate-50">
        
        {/* Main Header */}
        <header className="h-16 bg-white border-b border-gray-200 px-6 flex justify-between items-center z-10">
          <div className="text-left select-none">
            <h2 className="text-sm font-bold text-gray-900 capitalize">
              {activeTab === 'overview' ? 'Dashboard Overview' : activeTab}
            </h2>
            <p className="text-[10px] text-gray-500">
              Sipalay Environmental Protection Office Portal • Live
            </p>
          </div>

          <div className="flex items-center gap-4 text-xs">
            <span className="font-mono text-[11px] bg-gray-100 border border-gray-200 px-2.5 py-1 rounded-md text-gray-600">
              UTC: 2024-05-15 09:41
            </span>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-brand-100 border border-brand-200 text-brand-700 flex items-center justify-center font-bold text-xs uppercase shadow-inner">
                SA
              </div>
              <div className="text-left select-none hidden md:block">
                <span className="font-semibold block text-gray-800">Sipalay Admin</span>
                <span className="text-[9px] text-gray-400 block -mt-0.5">Manager Account</span>
              </div>
            </div>
          </div>
        </header>

        {/* WORKSPACE PORTAL CONTAINER */}
        <div className="flex-1 overflow-y-auto p-6">
          
          {/* SCREEN 1: OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              
              {/* Dynamic Stats Grid */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                
                {/* Stat 1: Total Tourists */}
                <div className="bg-white border border-gray-200 rounded-2xl p-4 shadow-sm flex items-center justify-between">
                  <div className="text-left">
                    <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Total Tourists</span>
                    <h3 className="text-2xl font-black font-display text-gray-900 mt-1">
                      {stats.totalTourists.toLocaleString()}
                    </h3>
                    <div className="flex items-center gap-1 mt-1.5 text-xs text-green-600 font-medium">
                      <TrendingUp className="w-3.5 h-3.5" />
                      <span>+12.5%</span>
                    </div>
                  </div>
                  <div className="w-11 h-11 bg-brand-50 border border-brand-100 rounded-xl flex items-center justify-center text-brand-600">
                    <Users className="w-5 h-5" />
                  </div>
                </div>

                {/* Stat 2: Total Collection */}
                <div className="bg-white border border-gray-200 rounded-2xl p-4 shadow-sm flex items-center justify-between">
                  <div className="text-left">
                    <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Total Collection</span>
                    <h3 className="text-2xl font-black font-display text-gray-900 mt-1">
                      ₱{stats.totalCollections.toLocaleString()}.00
                    </h3>
                    <div className="flex items-center gap-1 mt-1.5 text-xs text-green-600 font-medium">
                      <TrendingUp className="w-3.5 h-3.5" />
                      <span>+15.8%</span>
                    </div>
                  </div>
                  <div className="w-11 h-11 bg-emerald-50 border border-emerald-100 rounded-xl flex items-center justify-center text-emerald-600">
                    <DollarSign className="w-5 h-5" />
                  </div>
                </div>

                {/* Stat 3: Total Visits */}
                <div className="bg-white border border-gray-200 rounded-2xl p-4 shadow-sm flex items-center justify-between">
                  <div className="text-left">
                    <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Total Visits</span>
                    <h3 className="text-2xl font-black font-display text-gray-900 mt-1">
                      {stats.totalVisits.toLocaleString()}
                    </h3>
                    <div className="flex items-center gap-1 mt-1.5 text-xs text-green-600 font-medium">
                      <TrendingUp className="w-3.5 h-3.5" />
                      <span>+10.3%</span>
                    </div>
                  </div>
                  <div className="w-11 h-11 bg-indigo-50 border border-indigo-100 rounded-xl flex items-center justify-center text-indigo-600">
                    <QrCode className="w-5 h-5" />
                  </div>
                </div>

                {/* Stat 4: Active Destinations */}
                <div className="bg-white border border-gray-200 rounded-2xl p-4 shadow-sm flex items-center justify-between">
                  <div className="text-left">
                    <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Active Sites</span>
                    <h3 className="text-2xl font-black font-display text-gray-900 mt-1">
                      {stats.activeDestinations}
                    </h3>
                    <div className="flex items-center gap-1 mt-1.5 text-xs text-gray-500 font-normal">
                      <span>Monitored live</span>
                    </div>
                  </div>
                  <div className="w-11 h-11 bg-amber-50 border border-amber-100 rounded-xl flex items-center justify-center text-amber-600">
                    <Compass className="w-5 h-5" />
                  </div>
                </div>

              </div>

              {/* Grid: Charts & Ranked list */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                {/* 1. Tourist Arrivals Chart Box (Cols-2) */}
                <div className="lg:col-span-2 bg-white border border-gray-200 rounded-2xl p-5 shadow-sm text-left">
                  <div className="flex justify-between items-center mb-4">
                    <div>
                      <h4 className="text-sm font-bold text-gray-900">Tourist Arrivals Trend</h4>
                      <p className="text-[10px] text-gray-400">Comparing current week (May 1 - 15, 2024) vs prior week</p>
                    </div>
                    <div className="flex items-center gap-4 text-[10px] font-semibold text-gray-500">
                      <div className="flex items-center gap-1.5">
                        <span className="w-3 h-3 bg-brand-500 rounded-full inline-block"></span>
                        <span>This Period</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="w-3 h-3 bg-gray-300 rounded-full inline-block"></span>
                        <span>Last Period</span>
                      </div>
                    </div>
                  </div>

                  <div className="h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                        <defs>
                          <linearGradient id="colorThis" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#108548" stopOpacity={0.2}/>
                            <stop offset="95%" stopColor="#108548" stopOpacity={0}/>
                          </linearGradient>
                          <linearGradient id="colorLast" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#9ca3af" stopOpacity={0.1}/>
                            <stop offset="95%" stopColor="#9ca3af" stopOpacity={0}/>
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                        <XAxis dataKey="date" stroke="#94a3b8" fontSize={9} tickLine={false} />
                        <YAxis stroke="#94a3b8" fontSize={9} tickLine={false} axisLine={false} />
                        <Tooltip />
                        <Area type="monotone" dataKey="thisPeriod" stroke="#108548" strokeWidth={2} fillOpacity={1} fill="url(#colorThis)" />
                        <Area type="monotone" dataKey="lastPeriod" stroke="#9ca3af" strokeWidth={1.5} strokeDasharray="3 3" fillOpacity={1} fill="url(#colorLast)" />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* 2. Destination Ranking Box (Cols-1) */}
                <div className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm flex flex-col text-left">
                  <div className="flex justify-between items-center mb-3">
                    <h4 className="text-sm font-bold text-gray-900">Destination Ranking</h4>
                    <span className="text-[10px] text-gray-400">Live</span>
                  </div>

                  {/* Tab Selector inside Card */}
                  <div className="grid grid-cols-3 gap-1 bg-gray-100 p-1 rounded-xl mb-4">
                    <button 
                      onClick={() => setRankingTab('visits')}
                      className={`py-1 text-[10px] font-bold rounded-lg transition cursor-pointer text-center ${
                        rankingTab === 'visits' ? 'bg-white text-brand-700 shadow-xs' : 'text-gray-500 hover:text-gray-800'
                      }`}
                    >
                      By Visits
                    </button>
                    <button 
                      onClick={() => setRankingTab('revenue')}
                      className={`py-1 text-[10px] font-bold rounded-lg transition cursor-pointer text-center ${
                        rankingTab === 'revenue' ? 'bg-white text-brand-700 shadow-xs' : 'text-gray-500 hover:text-gray-800'
                      }`}
                    >
                      By Revenue
                    </button>
                    <button 
                      onClick={() => setRankingTab('rating')}
                      className={`py-1 text-[10px] font-bold rounded-lg transition cursor-pointer text-center ${
                        rankingTab === 'rating' ? 'bg-white text-brand-700 shadow-xs' : 'text-gray-500 hover:text-gray-800'
                      }`}
                    >
                      By Rating
                    </button>
                  </div>

                  {/* Ranked list */}
                  <div className="space-y-3 flex-1 overflow-y-auto max-h-[250px] pr-1">
                    {sortedDestinations.map((dest, idx) => (
                      <div key={dest.id} className="flex items-center gap-3">
                        <span className="text-xs font-bold text-gray-400 w-4">{idx + 1}</span>
                        <img 
                          src={dest.image} 
                          alt={dest.name} 
                          referrerPolicy="no-referrer"
                          className="w-10 h-10 rounded-lg object-cover bg-gray-100 flex-shrink-0"
                        />
                        <div className="flex-1 text-left min-w-0">
                          <span className="text-xs font-bold text-gray-800 block truncate">{dest.name}</span>
                          <span className="text-[9px] text-gray-400 block -mt-0.5">
                            {rankingTab === 'visits' && `${dest.visits.toLocaleString()} visits`}
                            {rankingTab === 'revenue' && `₱${dest.revenue.toLocaleString()} collected`}
                            {rankingTab === 'rating' && `${dest.rating} average rating`}
                          </span>
                        </div>
                        <div className="text-right">
                          <span className="text-[10px] font-bold text-brand-700 bg-brand-50 px-1.5 py-0.5 rounded">
                            {rankingTab === 'visits' && dest.visits}
                            {rankingTab === 'revenue' && `₱${Math.floor(dest.revenue/1000)}k`}
                            {rankingTab === 'rating' && `${dest.rating} ★`}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

              </div>

              {/* Bottom Quick-View grid (Logs & Action triggers) */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* 1. Live Check-in Feed Widget */}
                <div className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm text-left flex flex-col h-80">
                  <div className="flex justify-between items-center mb-3">
                    <h4 className="text-sm font-bold text-gray-900">Live QR Verification Log</h4>
                    <button 
                      onClick={() => setActiveTab('verifications')} 
                      className="text-[10px] text-brand-600 hover:underline font-bold"
                    >
                      View All Logs
                    </button>
                  </div>
                  <div className="space-y-2 flex-1 overflow-y-auto pr-1">
                    {verificationLogs.slice(0, 5).map(log => (
                      <div key={log.id} className="p-3 bg-slate-50 border border-gray-100 rounded-xl flex justify-between items-center text-xs">
                        <div className="text-left space-y-0.5">
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-gray-800">{log.touristName}</span>
                            <span className="font-mono text-[9px] text-gray-400">({log.passId})</span>
                          </div>
                          <p className="text-[10px] text-gray-500">{log.location} • {new Date(log.scannedAt).toLocaleTimeString()}</p>
                        </div>
                        <div>
                          <span className={`px-2 py-0.5 rounded-full font-bold text-[9px] uppercase ${
                            log.status === 'success' 
                              ? 'bg-green-100 text-green-700 border border-green-200' 
                              : 'bg-rose-100 text-rose-700 border border-rose-200'
                          }`}>
                            {log.status === 'success' ? 'Approved' : 'Denied'}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* 2. Short-cuts & Analytics Reports panel */}
                <div className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm text-left flex flex-col justify-between">
                  <div>
                    <h4 className="text-sm font-bold text-gray-900 mb-3">Sipalay Environmental Reports</h4>
                    <p className="text-[11px] text-gray-500 mb-4">
                      Directly generate audit-ready compliance summaries for local environment and local government reviews.
                    </p>

                    <div className="grid grid-cols-2 gap-3">
                      <div 
                        onClick={() => { setActiveTab('reports'); setSelectedReport('daily'); }}
                        className="p-3 border border-gray-100 hover:border-brand-200 rounded-xl bg-slate-50 hover:bg-brand-50/20 cursor-pointer text-left transition"
                      >
                        <span className="text-xs font-bold text-gray-700 block">Daily Collection</span>
                        <span className="text-[9px] text-gray-400">Environmental fee summaries</span>
                      </div>
                      <div 
                        onClick={() => { setActiveTab('reports'); setSelectedReport('monthly'); }}
                        className="p-3 border border-gray-100 hover:border-brand-200 rounded-xl bg-slate-50 hover:bg-brand-50/20 cursor-pointer text-left transition"
                      >
                        <span className="text-xs font-bold text-gray-700 block">Monthly Arrivals</span>
                        <span className="text-[9px] text-gray-400">Tourist metrics & forecast</span>
                      </div>
                      <div 
                        onClick={() => { setActiveTab('reports'); setSelectedReport('destinations'); }}
                        className="p-3 border border-gray-100 hover:border-brand-200 rounded-xl bg-slate-50 hover:bg-brand-50/20 cursor-pointer text-left transition"
                      >
                        <span className="text-xs font-bold text-gray-700 block">Destination Ranking</span>
                        <span className="text-[9px] text-gray-400">Site traffic & rating indices</span>
                      </div>
                      <div 
                        onClick={() => { setActiveTab('reports'); setSelectedReport('verifications'); }}
                        className="p-3 border border-gray-100 hover:border-brand-200 rounded-xl bg-slate-50 hover:bg-brand-50/20 cursor-pointer text-left transition"
                      >
                        <span className="text-xs font-bold text-gray-700 block">Verification Audit</span>
                        <span className="text-[9px] text-gray-400">QR pass entry validation logs</span>
                      </div>
                    </div>
                  </div>

                  <button 
                    onClick={() => setActiveTab('reports')}
                    className="mt-4 w-full py-2.5 bg-brand-500 hover:bg-brand-600 text-white font-bold rounded-xl text-xs uppercase tracking-wide flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <span>Go to Reports Hub</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>

              </div>

            </div>
          )}

          {/* SCREEN 2: REGISTRATIONS */}
          {activeTab === 'registrations' && (
            <div className="space-y-4">
              
              {/* Filter Row */}
              <div className="bg-white border border-gray-200 rounded-2xl p-4 shadow-sm flex flex-col md:flex-row gap-3 justify-between items-center">
                {/* Search Bar */}
                <div className="w-full md:w-80 relative">
                  <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input 
                    type="text"
                    value={searchTerm}
                    onChange={e => setSearchTerm(e.target.value)}
                    placeholder="Search by name, ID or email..."
                    className="w-full pl-9 pr-4 py-2 border border-gray-200 focus:outline-none focus:border-brand-500 rounded-xl text-xs text-gray-800 placeholder-gray-400"
                  />
                </div>

                {/* Select filters */}
                <div className="flex gap-3 w-full md:w-auto">
                  <select
                    value={filterType}
                    onChange={e => setFilterType(e.target.value as any)}
                    className="px-3 py-2 border border-gray-200 rounded-xl text-xs bg-white text-gray-600 font-medium cursor-pointer focus:outline-none focus:border-brand-500"
                  >
                    <option value="all">All Tourists</option>
                    <option value="domestic">Domestic Only</option>
                    <option value="foreign">Foreign Only</option>
                  </select>

                  <select
                    value={filterStatus}
                    onChange={e => setFilterStatus(e.target.value as any)}
                    className="px-3 py-2 border border-gray-200 rounded-xl text-xs bg-white text-gray-600 font-medium cursor-pointer focus:outline-none focus:border-brand-500"
                  >
                    <option value="all">All Payment Status</option>
                    <option value="paid">Paid Only</option>
                    <option value="pending">Pending Only</option>
                  </select>
                </div>
              </div>

              {/* Table list */}
              <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden shadow-sm">
                <table className="w-full border-collapse text-left text-xs">
                  <thead>
                    <tr className="bg-gray-50 border-b border-gray-200 text-gray-400 font-bold uppercase tracking-wider text-[9px]">
                      <th className="p-4">Pass ID</th>
                      <th className="p-4">Full Name</th>
                      <th className="p-4">Home Address</th>
                      <th className="p-4">Visit Date</th>
                      <th className="p-4 text-center">Pax Count</th>
                      <th className="p-4">Payment Method</th>
                      <th className="p-4">Status</th>
                      <th className="p-4">Checked-in</th>
                      <th className="p-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-150">
                    {filteredTourists.length === 0 ? (
                      <tr>
                        <td colSpan={9} className="p-8 text-center text-gray-400 font-medium">
                          No tourist registrations found matching filters.
                        </td>
                      </tr>
                    ) : (
                      filteredTourists.map(t => (
                        <tr key={t.id} className="hover:bg-slate-50 transition">
                          <td className="p-4 font-mono font-semibold text-gray-500">{t.id}</td>
                          <td className="p-4">
                            <div>
                              <span className="font-bold text-gray-900 block">{t.fullName}</span>
                              <span className="text-[10px] text-gray-400 block">{t.email}</span>
                            </div>
                          </td>
                          <td className="p-4 text-gray-600 font-normal">{t.address}</td>
                          <td className="p-4 font-semibold text-gray-700">{t.dateOfVisit}</td>
                          <td className="p-4 text-center">
                            <span className="font-bold text-gray-900 bg-gray-100 px-2 py-0.5 rounded-full">
                              {t.companionsCount + 1} Pax
                            </span>
                          </td>
                          <td className="p-4 capitalize text-gray-600">
                            {t.paymentMethod || '—'}
                          </td>
                          <td className="p-4">
                            <span className={`px-2 py-0.5 rounded-full font-bold text-[9px] uppercase ${
                              t.paymentStatus === 'paid' 
                                ? 'bg-green-100 text-green-700 border border-green-200' 
                                : 'bg-amber-100 text-amber-700 border border-amber-200'
                            }`}>
                              {t.paymentStatus}
                            </span>
                          </td>
                          <td className="p-4">
                            <span className={`px-2 py-0.5 rounded-full font-bold text-[9px] uppercase ${
                              t.verificationStatus === 'verified' 
                                ? 'bg-indigo-100 text-indigo-700 border border-indigo-200' 
                                : 'bg-gray-100 text-gray-400 border border-gray-200'
                            }`}>
                              {t.verificationStatus === 'verified' ? 'Verified' : 'Pending'}
                            </span>
                          </td>
                          <td className="p-4 text-right">
                            <button 
                              onClick={() => setSelectedTouristPass(t)}
                              className="px-2 py-1 bg-white hover:bg-slate-50 border border-gray-200 rounded-lg text-[10px] font-bold text-gray-600 transition flex items-center gap-1 cursor-pointer float-right"
                            >
                              <Eye className="w-3.5 h-3.5 text-gray-400" />
                              <span>View Ecopass</span>
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

            </div>
          )}

          {/* SCREEN 3: PAYMENTS LEDGER */}
          {activeTab === 'payments' && (
            <div className="space-y-4">
              
              {/* Payment Statistics Header Grid */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-white border border-gray-200 p-4 rounded-2xl shadow-sm text-left">
                  <span className="text-[9px] font-bold text-gray-400 uppercase tracking-wider block">Completed Collections</span>
                  <h4 className="text-xl font-black font-display text-emerald-600 mt-1">
                    ₱{(123400 + tourists.filter(t => t.paymentStatus === 'paid').reduce((a, b) => a + b.amountPaid, 0)).toLocaleString()}.00
                  </h4>
                  <span className="text-[10px] text-gray-400">Sum of GCash, Maya, Bank and Approved cash</span>
                </div>
                <div className="bg-white border border-gray-200 p-4 rounded-2xl shadow-sm text-left">
                  <span className="text-[9px] font-bold text-gray-400 uppercase tracking-wider block">Pending Approvals</span>
                  <h4 className="text-xl font-black font-display text-amber-600 mt-1">
                    ₱{tourists.filter(t => t.paymentStatus === 'pending').reduce((a, b) => a + (b.touristType === 'domestic' ? domesticFee : foreignFee) * (b.companionsCount + 1), 0).toLocaleString()}.00
                  </h4>
                  <span className="text-[10px] text-gray-400">Awaiting tourist Cash payment verification</span>
                </div>
                <div className="bg-white border border-gray-200 p-4 rounded-2xl shadow-sm text-left">
                  <span className="text-[9px] font-bold text-gray-400 uppercase tracking-wider block">Payment Gateways</span>
                  <div className="flex gap-2 mt-2">
                    <span className="text-[9px] font-bold bg-blue-50 text-blue-700 px-1.5 py-0.5 rounded">GCash Active</span>
                    <span className="text-[9px] font-bold bg-green-50 text-green-700 px-1.5 py-0.5 rounded">Maya Active</span>
                    <span className="text-[9px] font-bold bg-amber-50 text-amber-700 px-1.5 py-0.5 rounded">Cash Counter</span>
                  </div>
                </div>
              </div>

              {/* Payments filter bar */}
              <div className="bg-white border border-gray-200 rounded-2xl p-4 shadow-sm flex justify-between items-center">
                <div className="relative w-80">
                  <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input 
                    type="text"
                    value={paymentSearch}
                    onChange={e => setPaymentSearch(e.target.value)}
                    placeholder="Search ledger by name or pass ID..."
                    className="w-full pl-9 pr-4 py-2 border border-gray-200 focus:outline-none focus:border-brand-500 rounded-xl text-xs"
                  />
                </div>

                <select
                  value={paymentMethodFilter}
                  onChange={e => setPaymentMethodFilter(e.target.value as any)}
                  className="px-3 py-2 border border-gray-200 rounded-xl text-xs bg-white text-gray-600 font-semibold cursor-pointer focus:outline-none focus:border-brand-500"
                >
                  <option value="all">All Gateways</option>
                  <option value="gcash">GCash</option>
                  <option value="maya">Maya</option>
                  <option value="bank">Bank Transfer</option>
                  <option value="cash">Cash (In-Person)</option>
                </select>
              </div>

              {/* Payments table */}
              <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden shadow-sm">
                <table className="w-full border-collapse text-left text-xs">
                  <thead>
                    <tr className="bg-gray-50 border-b border-gray-200 text-gray-400 font-bold uppercase tracking-wider text-[9px] p-4">
                      <th className="p-4">Txn ID</th>
                      <th className="p-4">Pass ID</th>
                      <th className="p-4">Payer Name</th>
                      <th className="p-4">Gateway</th>
                      <th className="p-4 text-center">No. of Pax</th>
                      <th className="p-4">Amount</th>
                      <th className="p-4">Status</th>
                      <th className="p-4 text-right">Verification Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-150">
                    {filteredPayments.length === 0 ? (
                      <tr>
                        <td colSpan={8} className="p-8 text-center text-gray-400 font-medium">
                          No transactions registered in current view.
                        </td>
                      </tr>
                    ) : (
                      filteredPayments.map((t, idx) => {
                        const calculatedAmount = t.amountPaid || (t.touristType === 'domestic' ? domesticFee : foreignFee) * (t.companionsCount + 1);
                        return (
                          <tr key={t.id} className="hover:bg-slate-50 transition">
                            <td className="p-4 font-mono font-semibold text-gray-400">TXN-55{100 + idx}</td>
                            <td className="p-4 font-mono font-semibold text-gray-600">{t.id}</td>
                            <td className="p-4 font-bold text-gray-900">{t.fullName}</td>
                            <td className="p-4 uppercase text-gray-500 font-semibold text-[10px]">{t.paymentMethod}</td>
                            <td className="p-4 text-center font-bold text-gray-800">{t.companionsCount + 1} Pax</td>
                            <td className="p-4 font-black text-emerald-700 text-xs">₱{calculatedAmount}.00</td>
                            <td className="p-4">
                              <span className={`px-2 py-0.5 rounded-full font-bold text-[9px] uppercase ${
                                t.paymentStatus === 'paid' 
                                  ? 'bg-green-100 text-green-700 border border-green-200' 
                                  : 'bg-amber-100 text-amber-700 border border-amber-200'
                              }`}>
                                {t.paymentStatus}
                              </span>
                            </td>
                            <td className="p-4 text-right">
                              {t.paymentStatus === 'pending' ? (
                                <button 
                                  onClick={() => approveCashPayment(t.id)}
                                  className="px-2.5 py-1.5 bg-emerald-500 hover:bg-emerald-600 text-white rounded-lg text-[10px] font-bold tracking-wide uppercase transition shadow-sm cursor-pointer float-right"
                                >
                                  Approve Cash
                                </button>
                              ) : (
                                <span className="text-[10px] text-gray-400 font-semibold flex items-center justify-end gap-1 select-none">
                                  <CheckCircle className="w-3.5 h-3.5 text-green-500 inline" />
                                  <span>Collected</span>
                                </span>
                              )}
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>

            </div>
          )}

          {/* SCREEN 4: QR VERIFICATION LOGS */}
          {activeTab === 'verifications' && (
            <div className="space-y-4">
              
              {/* Filter / Search header */}
              <div className="bg-white border border-gray-200 rounded-2xl p-4 shadow-sm flex justify-between items-center">
                <div className="relative w-80">
                  <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input 
                    type="text"
                    value={logSearch}
                    onChange={e => setLogSearch(e.target.value)}
                    placeholder="Search audit trail logs..."
                    className="w-full pl-9 pr-4 py-2 border border-gray-200 focus:outline-none focus:border-brand-500 rounded-xl text-xs"
                  />
                </div>
                <div className="text-[10px] text-gray-400 font-semibold select-none">
                  Showing {filteredLogs.length} QR scans
                </div>
              </div>

              {/* Logs Audit List */}
              <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden shadow-sm">
                <table className="w-full border-collapse text-left text-xs">
                  <thead>
                    <tr className="bg-gray-50 border-b border-gray-200 text-gray-400 font-bold uppercase tracking-wider text-[9px] p-4">
                      <th className="p-4">Scan Time</th>
                      <th className="p-4">Pass ID</th>
                      <th className="p-4">Visitor/Tourist Name</th>
                      <th className="p-4">Verification Location</th>
                      <th className="p-4">Status Result</th>
                      <th className="p-4">Error Diagnostics</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-150">
                    {filteredLogs.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="p-8 text-center text-gray-400 font-medium">
                          No QR scan logs recorded in database yet.
                        </td>
                      </tr>
                    ) : (
                      filteredLogs.map(log => (
                        <tr key={log.id} className="hover:bg-slate-50 transition">
                          <td className="p-4 text-gray-500 font-medium">
                            {new Date(log.scannedAt).toLocaleString()}
                          </td>
                          <td className="p-4 font-mono font-semibold text-gray-500">{log.passId}</td>
                          <td className="p-4 font-bold text-gray-900">{log.touristName}</td>
                          <td className="p-4 text-gray-600 font-semibold">{log.location}</td>
                          <td className="p-4">
                            <span className={`px-2.5 py-0.5 rounded-full font-bold text-[9px] uppercase inline-flex items-center gap-1 ${
                              log.status === 'success' 
                                ? 'bg-green-100 text-green-700 border border-green-200' 
                                : 'bg-rose-100 text-rose-700 border border-rose-200'
                            }`}>
                              {log.status === 'success' ? (
                                <>
                                  <CheckCircle className="w-3 h-3" />
                                  <span>Entry Approved</span>
                                </>
                              ) : (
                                <>
                                  <XCircle className="w-3 h-3" />
                                  <span>Denied</span>
                                </>
                              )}
                            </span>
                          </td>
                          <td className="p-4 font-normal text-rose-600 italic">
                            {log.errorMessage || '—'}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

            </div>
          )}

          {/* SCREEN 5: DESTINATIONS list */}
          {activeTab === 'destinations' && (
            <div className="space-y-6">
              
              {/* Description */}
              <div className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm text-left">
                <h3 className="text-sm font-bold text-gray-900 mb-1">Preserve and Monitor Sipalay's Ecotourism Sites</h3>
                <p className="text-xs text-gray-500">
                  Track dynamic visits, revenue generation share, and real traveler satisfaction indices for each key ecological destination in Sipalay City.
                </p>
              </div>

              {/* Grid cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {destinations.map((dest) => (
                  <div key={dest.id} className="bg-white border border-gray-200 rounded-2xl overflow-hidden shadow-sm flex flex-col justify-between">
                    <div>
                      <div className="h-40 bg-slate-100 relative">
                        <img 
                          src={dest.image} 
                          alt={dest.name} 
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute top-3 left-3 bg-brand-900/85 backdrop-blur-sm text-white px-2.5 py-1 rounded text-[9px] font-bold uppercase tracking-wider">
                          {dest.category}
                        </div>
                      </div>

                      {/* Info body */}
                      <div className="p-4 text-left space-y-2">
                        <div className="flex justify-between items-baseline">
                          <h4 className="text-sm font-bold text-gray-900">{dest.name}</h4>
                          <div className="flex items-center gap-1 text-xs text-amber-500 font-bold">
                            <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-400" />
                            <span>{dest.rating}</span>
                          </div>
                        </div>
                        <p className="text-xs text-gray-500 font-normal leading-relaxed">{dest.description}</p>
                      </div>
                    </div>

                    {/* Stats summary row */}
                    <div className="bg-slate-50 border-t border-gray-100 p-4 grid grid-cols-2 gap-2 text-left">
                      <div>
                        <span className="text-[9px] text-gray-400 font-bold uppercase block">Total Visits</span>
                        <span className="text-sm font-extrabold text-gray-800 font-display">{dest.visits.toLocaleString()} Pax</span>
                      </div>
                      <div>
                        <span className="text-[9px] text-gray-400 font-bold uppercase block">Revenue Share</span>
                        <span className="text-sm font-extrabold text-emerald-700 font-display">₱{dest.revenue.toLocaleString()}.00</span>
                      </div>
                    </div>

                  </div>
                ))}
              </div>

            </div>
          )}

          {/* SCREEN 6: RANKING REPORT VISUALS */}
          {activeTab === 'ranking' && (
            <div className="space-y-6">
              
              <div className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm text-left">
                <h3 className="text-sm font-bold text-gray-900">Sipalay City Destination Analytics</h3>
                <p className="text-xs text-gray-500">
                  Visual breakdown of traveler distribution, environmental revenue collection share, and public satisfaction indexes.
                </p>
              </div>

              {/* Graphical representation via Recharts */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                
                {/* Chart 1: Visits Bar Chart */}
                <div className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm text-left">
                  <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-4">Traffic visits by Destination</h4>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={destinations} layout="vertical" margin={{ top: 10, right: 10, left: 30, bottom: 10 }}>
                        <CartesianGrid strokeDasharray="3 3" horizontal={true} stroke="#f1f5f9" />
                        <XAxis type="number" stroke="#94a3b8" fontSize={9} />
                        <YAxis type="category" dataKey="name" stroke="#94a3b8" fontSize={9} tickLine={false} />
                        <Tooltip />
                        <Bar dataKey="visits" fill="#108548" radius={[0, 4, 4, 0]}>
                          {destinations.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={index === 0 ? '#108548' : index === 1 ? '#0b6c3a' : '#09572e'} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Chart 2: Revenue Pie-like Share Bar */}
                <div className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm text-left">
                  <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-4">Revenue generation share (₱)</h4>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={destinations} margin={{ top: 10, right: 10, left: 0, bottom: 10 }}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                        <XAxis dataKey="name" stroke="#94a3b8" fontSize={9} tickLine={false} />
                        <YAxis stroke="#94a3b8" fontSize={9} tickLine={false} />
                        <Tooltip />
                        <Bar dataKey="revenue" fill="#047857" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

              </div>

            </div>
          )}

          {/* SCREEN 7: COMPLIANCE REPORTS */}
          {activeTab === 'reports' && (
            <div className="space-y-6">
              
              {/* Reports Navigation Tabs */}
              <div className="bg-white border border-gray-200 rounded-2xl p-4 shadow-sm flex flex-wrap gap-2">
                <button 
                  onClick={() => setSelectedReport('daily')}
                  className={`px-4 py-2 text-xs font-bold rounded-xl transition cursor-pointer ${
                    selectedReport === 'daily' ? 'bg-brand-500 text-white shadow-sm' : 'bg-slate-100 hover:bg-slate-200 text-gray-600'
                  }`}
                >
                  Daily Environmental Collection Report
                </button>
                <button 
                  onClick={() => setSelectedReport('monthly')}
                  className={`px-4 py-2 text-xs font-bold rounded-xl transition cursor-pointer ${
                    selectedReport === 'monthly' ? 'bg-brand-500 text-white shadow-sm' : 'bg-slate-100 hover:bg-slate-200 text-gray-600'
                  }`}
                >
                  Monthly Arrivals Summary Report
                </button>
                <button 
                  onClick={() => setSelectedReport('destinations')}
                  className={`px-4 py-2 text-xs font-bold rounded-xl transition cursor-pointer ${
                    selectedReport === 'destinations' ? 'bg-brand-500 text-white shadow-sm' : 'bg-slate-100 hover:bg-slate-200 text-gray-600'
                  }`}
                >
                  Destination Performance Audit
                </button>
              </div>

              {/* REPORT DISPLAY PLATFORM */}
              <div className="bg-white border border-gray-200 rounded-2xl p-8 shadow-sm text-slate-800 text-left relative max-w-4xl mx-auto border-t-8 border-t-brand-700">
                
                {/* Print button overlay */}
                <div className="absolute top-6 right-6 flex gap-2">
                  <button 
                    onClick={() => window.print()}
                    className="p-2 border border-gray-200 rounded-lg hover:bg-slate-50 text-gray-600 transition flex items-center justify-center gap-1.5 cursor-pointer text-xs font-bold"
                  >
                    <Printer className="w-4 h-4" />
                    <span>Print</span>
                  </button>
                  <button 
                    onClick={() => alert('Report summary compiled and sent to local government hub.')}
                    className="p-2 bg-brand-500 hover:bg-brand-600 text-white rounded-lg transition flex items-center justify-center gap-1.5 cursor-pointer text-xs font-bold"
                  >
                    <Download className="w-4 h-4" />
                    <span>Export PDF</span>
                  </button>
                </div>

                {/* Sipalay City Letterhead */}
                <div className="text-center pb-6 border-b border-gray-300 space-y-1">
                  <span className="text-[10px] tracking-widest font-bold text-gray-400 block uppercase">Republic of the Philippines</span>
                  <h3 className="text-md font-black tracking-wide font-display text-gray-900 leading-none">PROVINCE OF NEGROS OCCIDENTAL</h3>
                  <h4 className="text-xs font-extrabold text-brand-700">City Government of Sipalay</h4>
                  <p className="text-[9px] text-gray-400">Office of the Tourism and Environmental Protection Division</p>
                </div>

                {/* Report specifics */}
                <div className="py-6 space-y-4">
                  <div className="flex justify-between items-start text-xs">
                    <div>
                      <span className="text-gray-400 block text-[9px] uppercase font-bold">REPORT CLASSIFICATION</span>
                      <span className="font-bold text-gray-800 capitalize text-sm">
                        {selectedReport === 'daily' && 'Daily Fee Collection Summary'}
                        {selectedReport === 'monthly' && 'Monthly Traffic & Arrival Summary'}
                        {selectedReport === 'destinations' && 'Destination Traffic & Audit Report'}
                      </span>
                    </div>
                    <div className="text-right">
                      <span className="text-gray-400 block text-[9px] uppercase font-bold">DATE GENERATED</span>
                      <span className="font-mono font-semibold text-gray-700">2024-05-15 09:41 UTC</span>
                    </div>
                  </div>

                  <hr className="border-gray-200" />

                  {/* Daily Report contents */}
                  {selectedReport === 'daily' && (
                    <div className="space-y-4 text-xs">
                      <p className="text-[11px] text-gray-500 leading-relaxed">
                        This document serves as the formal ledger summary of environmental fees collected at all active checkpoints in Sipalay City on May 15, 2024.
                      </p>

                      <div className="bg-slate-50 border border-gray-100 p-4 rounded-xl grid grid-cols-3 gap-2">
                        <div>
                          <span className="text-gray-400 block text-[9px] uppercase">GCash Collections</span>
                          <span className="font-black text-gray-800">₱{tourists.filter(t => t.paymentMethod === 'gcash' && t.paymentStatus === 'paid').reduce((a, b) => a + b.amountPaid, 0).toLocaleString()}.00</span>
                        </div>
                        <div>
                          <span className="text-gray-400 block text-[9px] uppercase">Maya Collections</span>
                          <span className="font-black text-gray-800">₱{tourists.filter(t => t.paymentMethod === 'maya' && t.paymentStatus === 'paid').reduce((a, b) => a + b.amountPaid, 0).toLocaleString()}.00</span>
                        </div>
                        <div>
                          <span className="text-gray-400 block text-[9px] uppercase">Cash Counter Collections</span>
                          <span className="font-black text-emerald-700">₱{tourists.filter(t => t.paymentMethod === 'cash' && t.paymentStatus === 'paid').reduce((a, b) => a + b.amountPaid, 0).toLocaleString()}.00</span>
                        </div>
                      </div>

                      <table className="w-full text-xs text-left border-collapse mt-4">
                        <thead>
                          <tr className="bg-slate-100 text-gray-600 font-bold border-b border-gray-200">
                            <th className="p-2">Pass ID</th>
                            <th className="p-2">Payer</th>
                            <th className="p-2">Type</th>
                            <th className="p-2 text-center">Pax</th>
                            <th className="p-2">Method</th>
                            <th className="p-2 text-right">Fee Paid</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                          {tourists.filter(t => t.paymentStatus === 'paid').map(t => (
                            <tr key={t.id}>
                              <td className="p-2 font-mono font-bold text-gray-400">{t.id}</td>
                              <td className="p-2 font-semibold text-gray-800">{t.fullName}</td>
                              <td className="p-2 capitalize">{t.touristType}</td>
                              <td className="p-2 text-center">{t.companionsCount + 1}</td>
                              <td className="p-2 uppercase font-medium">{t.paymentMethod}</td>
                              <td className="p-2 text-right font-bold text-emerald-700">₱{t.amountPaid}.00</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}

                  {/* Monthly Report contents */}
                  {selectedReport === 'monthly' && (
                    <div className="space-y-4 text-xs">
                      <p className="text-[11px] text-gray-500 leading-relaxed">
                        Comprehensive monitoring of incoming tourists of Negros Occidental province. Compiled from digitized check-ins on Ecopass gates.
                      </p>

                      <div className="grid grid-cols-2 gap-4">
                        <div className="border border-gray-200 p-3 rounded-xl bg-slate-50 text-left">
                          <span className="text-[9px] font-bold text-gray-400 block uppercase">Domestic Tourist Share</span>
                          <span className="text-lg font-black text-brand-700 font-display">
                            {tourists.filter(t => t.touristType === 'domestic').length} Registers
                          </span>
                        </div>
                        <div className="border border-gray-200 p-3 rounded-xl bg-slate-50 text-left">
                          <span className="text-[9px] font-bold text-gray-400 block uppercase">Foreign Tourist Share</span>
                          <span className="text-lg font-black text-indigo-700 font-display">
                            {tourists.filter(t => t.touristType === 'foreign').length} Registers
                          </span>
                        </div>
                      </div>

                      <p className="text-[10px] text-gray-400 italic">Historical projection predicts 14.5% higher arrivals next month.</p>
                    </div>
                  )}

                  {/* Destination Report contents */}
                  {selectedReport === 'destinations' && (
                    <div className="space-y-4 text-xs">
                      <p className="text-[11px] text-gray-500 leading-relaxed">
                        Live performance metrics and ratings audit of primary Sipalay attractions. Revenue sharing computed based on guest declarations.
                      </p>

                      <table className="w-full text-xs text-left border-collapse">
                        <thead>
                          <tr className="bg-slate-100 text-gray-600 font-bold border-b border-gray-200">
                            <th className="p-2">Rank</th>
                            <th className="p-2">Site Name</th>
                            <th className="p-2">Category</th>
                            <th className="p-2">Total Visits</th>
                            <th className="p-2">Rating Index</th>
                            <th className="p-2 text-right">Total Revenue Share</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                          {destinations.map((dest, idx) => (
                            <tr key={dest.id}>
                              <td className="p-2 font-bold text-gray-400">#{idx + 1}</td>
                              <td className="p-2 font-bold text-gray-800">{dest.name}</td>
                              <td className="p-2 text-gray-500">{dest.category}</td>
                              <td className="p-2 font-semibold">{dest.visits.toLocaleString()} Pax</td>
                              <td className="p-2 font-bold text-amber-600">{dest.rating} ★</td>
                              <td className="p-2 text-right font-black text-emerald-700">₱{dest.revenue.toLocaleString()}.00</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}

                </div>

                {/* Sign-offs for formal document look */}
                <div className="pt-12 grid grid-cols-2 gap-8 border-t border-gray-200 text-xs">
                  <div className="text-left space-y-4">
                    <span className="text-gray-400 block text-[9px] uppercase font-bold">PREPARED BY:</span>
                    <div>
                      <span className="font-bold block text-gray-800">AMALIA CASTILLO</span>
                      <span className="text-[10px] text-gray-400 block -mt-0.5">Sipalay Tourism Operations Lead</span>
                    </div>
                  </div>
                  <div className="text-right space-y-4">
                    <span className="text-gray-400 block text-[9px] uppercase font-bold">CERTIFIED CORRECT:</span>
                    <div>
                      <span className="font-bold block text-gray-800">HON. MARIA LIZA VALENZUELA</span>
                      <span className="text-[10px] text-gray-400 block -mt-0.5">City Environmental Officer</span>
                    </div>
                  </div>
                </div>

              </div>

            </div>
          )}

          {/* SCREEN 8: SYSTEM SETTINGS */}
          {activeTab === 'settings' && (
            <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm text-left max-w-2xl mx-auto space-y-6">
              
              <div>
                <h3 className="text-sm font-bold text-gray-900 flex items-center gap-2">
                  <Sliders className="w-4 h-4 text-brand-600" />
                  <span>ECOPASS System Configurations</span>
                </h3>
                <p className="text-xs text-gray-500 mt-0.5">
                  Manage municipal tariff rules, device validation rules, and system settings.
                </p>
              </div>

              <hr className="border-gray-200" />

              {/* Setting inputs */}
              <div className="space-y-4 text-xs">
                
                {/* Fees settings */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] uppercase font-bold text-gray-500">Domestic Environmental Fee (₱)</label>
                    <input 
                      type="number" 
                      value={domesticFee}
                      onChange={e => setDomesticFee(parseInt(e.target.value))}
                      className="w-full p-2 border border-gray-200 focus:outline-none focus:border-brand-500 rounded-xl"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] uppercase font-bold text-gray-500">Foreign Environmental Fee (₱)</label>
                    <input 
                      type="number" 
                      value={foreignFee}
                      onChange={e => setForeignFee(parseInt(e.target.value))}
                      className="w-full p-2 border border-gray-200 focus:outline-none focus:border-brand-500 rounded-xl"
                    />
                  </div>
                </div>

                {/* Companions limit */}
                <div className="space-y-1.5">
                  <label className="text-[10px] uppercase font-bold text-gray-500">Maximum Companions Per Ticket Pass</label>
                  <input 
                    type="number" 
                    value={companionsLimit}
                    onChange={e => setCompanionsLimit(parseInt(e.target.value))}
                    className="w-full p-2 border border-gray-200 focus:outline-none focus:border-brand-500 rounded-xl"
                  />
                  <p className="text-[10px] text-gray-400">Restricts massive group passes to prevent gate queue clogging.</p>
                </div>

                {/* Toggle online status */}
                <div className="flex items-center justify-between p-3 bg-slate-50 border border-gray-100 rounded-xl">
                  <div>
                    <span className="font-bold text-gray-800 block">QR Validator Gate Online Status</span>
                    <span className="text-[10px] text-gray-400">When disabled, checkers run on local fallback databases.</span>
                  </div>
                  <button 
                    onClick={() => setSystemOnline(!systemOnline)}
                    className={`px-3 py-1.5 rounded-lg text-[10px] font-bold tracking-wide uppercase transition cursor-pointer ${
                      systemOnline ? 'bg-green-100 text-green-700 border border-green-200' : 'bg-red-100 text-red-700 border border-red-200'
                    }`}
                  >
                    {systemOnline ? 'Online' : 'Offline Mode'}
                  </button>
                </div>

              </div>

              <div className="pt-4 border-t border-gray-200 flex justify-end gap-2 text-xs font-bold">
                <button 
                  onClick={() => alert('Configurations reset to municipal defaults.')}
                  className="px-4 py-2 border border-gray-200 rounded-xl hover:bg-slate-50 text-gray-600 transition cursor-pointer"
                >
                  Reset
                </button>
                <button 
                  onClick={() => alert('Municipal Ecopass parameters saved successfully.')}
                  className="px-4 py-2 bg-brand-500 hover:bg-brand-600 text-white rounded-xl transition cursor-pointer shadow-sm"
                >
                  Save Configurations
                </button>
              </div>

            </div>
          )}

        </div>

      </div>

      {/* 3. HIGH FIDELITY ECOPASS TICKET POPUP MODAL (For inspector or registration audit review) */}
      {selectedTouristPass && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-slate-900 text-white rounded-3xl max-w-sm w-full p-6 border border-slate-800 shadow-2xl relative">
            
            {/* Header / close */}
            <div className="flex justify-between items-center border-b border-white/5 pb-3 mb-4 text-xs font-bold text-brand-400">
              <span className="flex items-center gap-1">
                <Compass className="w-4 h-4" />
                <span>ECOPASS VERIFICATION VIEW</span>
              </span>
              <button 
                onClick={() => setSelectedTouristPass(null)}
                className="p-1 rounded bg-slate-850 hover:bg-slate-800 text-gray-400 hover:text-white cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* Ticket representation */}
            <div className="bg-white rounded-2xl p-4 text-slate-900 shadow-md border border-gray-100 flex flex-col relative text-left">
              
              <div className="absolute top-[60%] -left-3 w-6 h-6 bg-slate-900 rounded-full border-r border-gray-100"></div>
              <div className="absolute top-[60%] -right-3 w-6 h-6 bg-slate-900 rounded-full border-l border-gray-100"></div>

              <div className="flex justify-between items-start border-b border-dashed border-gray-200 pb-3 mb-3">
                <div>
                  <p className="text-[14px] font-black tracking-tight font-display text-brand-600">ECOPASS</p>
                  <p className="text-[8px] uppercase tracking-wider text-gray-400 font-bold">Sipalay City Environmental Pass</p>
                </div>
                <div className="bg-brand-50 px-2 py-0.5 rounded border border-brand-200 text-right">
                  <span className="text-[8px] font-extrabold text-brand-700 tracking-wider">
                    {selectedTouristPass.paymentStatus.toUpperCase()}
                  </span>
                </div>
              </div>

              {/* Simulated QR Code representation */}
              <div className="flex flex-col items-center justify-center py-2 relative bg-slate-50 border border-gray-100 rounded-xl my-2">
                <svg width="100" height="100" className="text-slate-900">
                  <rect width="100" height="100" fill="none" />
                  {/* Eye 1 */}
                  <rect x="5" y="5" width="25" height="25" fill="currentColor" rx="2" />
                  <rect x="10" y="10" width="15" height="15" fill="white" />
                  <rect x="13" y="13" width="9" height="9" fill="currentColor" />
                  {/* Eye 2 */}
                  <rect x="70" y="5" width="25" height="25" fill="currentColor" rx="2" />
                  <rect x="75" y="10" width="15" height="15" fill="white" />
                  <rect x="78" y="78" width="9" height="9" fill="currentColor" />
                  {/* Eye 3 */}
                  <rect x="5" y="70" width="25" height="25" fill="currentColor" rx="2" />
                  <rect x="10" y="75" width="15" height="15" fill="white" />
                  <rect x="13" y="78" width="9" height="9" fill="currentColor" />
                  <path d="M 40 10 h 5 v 5 h -5 z M 50 5 h 10 v 5 h -10 z M 45 25 h 5 v 5 h -5 z M 35 40 h 15 v 10 h -15 z M 60 45 h 10 v 10 h -10 z M 75 45 h 10 v 10 h -10 z" fill="currentColor" />
                </svg>
                <span className="text-[9px] font-mono tracking-wider font-semibold text-gray-400 mt-2">
                  {selectedTouristPass.id}
                </span>
              </div>

              {/* Details list */}
              <div className="pt-2 text-xs space-y-2">
                <div className="grid grid-cols-2 gap-2 text-[10px]">
                  <div>
                    <span className="text-gray-400 block font-normal">NAME</span>
                    <span className="font-bold text-gray-800">{selectedTouristPass.fullName}</span>
                  </div>
                  <div>
                    <span className="text-gray-400 block font-normal">DATE OF VISIT</span>
                    <span className="font-bold text-gray-800">{selectedTouristPass.dateOfVisit}</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 text-[10px]">
                  <div>
                    <span className="text-gray-400 block font-normal">VALID UNTIL</span>
                    <span className="font-bold text-brand-600">{selectedTouristPass.dateOfVisit} (11:59 PM)</span>
                  </div>
                  <div>
                    <span className="text-gray-400 block font-normal">NO. OF PERSONS</span>
                    <span className="font-bold text-gray-800">{selectedTouristPass.companionsCount + 1} Pax</span>
                  </div>
                </div>

                <div className="text-[9px] border-t border-gray-50 pt-1.5">
                  <span className="text-gray-400 block font-normal">DESTINATIONS</span>
                  <span className="font-semibold text-gray-700 truncate block">
                    {selectedTouristPass.destinations.map(d => destinations.find(dest => dest.id === d)?.name).join(', ')}
                  </span>
                </div>
              </div>

            </div>

            {/* Quick validation indicator inside popup */}
            <div className="mt-4 flex gap-2">
              <button 
                onClick={() => {
                  const res = verifyPass(selectedTouristPass.id, 'Inspector Review');
                  alert(res.message);
                  setSelectedTouristPass(null);
                }}
                className="flex-1 py-2 bg-brand-500 hover:bg-brand-600 text-white font-bold rounded-xl text-xs uppercase transition tracking-wider cursor-pointer text-center"
              >
                Scan / Check-in Pass
              </button>
              <button 
                onClick={() => setSelectedTouristPass(null)}
                className="py-2 px-4 bg-slate-800 hover:bg-slate-750 text-gray-300 rounded-xl text-xs font-bold transition cursor-pointer"
              >
                Close
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};

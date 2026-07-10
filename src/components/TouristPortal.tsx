/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  useApp 
} from '../context/AppContext';
import { 
  Tourist, 
  Destination 
} from '../types';
import { 
  User, 
  Mail, 
  Phone, 
  MapPin, 
  Users, 
  Calendar, 
  Check, 
  Compass, 
  QrCode, 
  ArrowRight, 
  ArrowLeft, 
  ShieldCheck, 
  Download, 
  Smartphone, 
  Heart, 
  Star, 
  Info,
  ExternalLink,
  ChevronRight,
  Camera,
  RotateCcw
} from 'lucide-react';

interface TouristPortalProps {
  onScanTrigger?: (passId: string) => void;
  bgImage?: string;
}

export const TouristPortal: React.FC<TouristPortalProps> = ({ onScanTrigger, bgImage }) => {
  const { 
    destinations, 
    registerTourist, 
    processPayment, 
    currentTourist, 
    setCurrentTourist,
    verifyPass,
    updateDestinationRating,
    resetTouristFlow
  } = useApp();

  // Internal screen flow state: 
  // 'landing' | 'register' | 'payment' | 'ticket' | 'scanner' | 'welcome'
  const [step, setStep] = useState<'landing' | 'register' | 'payment' | 'ticket' | 'scanner' | 'welcome'>('landing');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedDests, setSelectedDests] = useState<string[]>([]);
  const [activePaymentMethod, setActivePaymentMethod] = useState<Tourist['paymentMethod']>('gcash');

  // Form State
  const [formName, setFormName] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formPhone, setFormPhone] = useState('');
  const [formAddress, setFormAddress] = useState('');
  const [formType, setFormType] = useState<'domestic' | 'foreign'>('domestic');
  const [formCompanions, setFormCompanions] = useState(0);
  const [formDate, setFormDate] = useState(() => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow.toISOString().split('T')[0];
  });

  // Scanner Simulator State
  const { tourists } = useApp();
  const [selectedScannerPass, setSelectedScannerPass] = useState<string>('');
  const [scannerGate, setScannerGate] = useState('Tinagong Dagat Gate');
  const [scanResult, setScanResult] = useState<{
    scanned: boolean;
    success: boolean;
    message: string;
    tourist?: Tourist;
  } | null>(null);

  // Ratings UI state
  const [ratedDests, setRatedDests] = useState<Record<string, number>>({});

  const handleStart = () => {
    setStep('register');
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName || !formEmail || !formPhone || !formAddress || selectedDests.length === 0) {
      alert('Please fill out all required fields and select at least one destination.');
      return;
    }

    setIsSubmitting(true);
    // Simulate brief loading
    setTimeout(() => {
      registerTourist({
        fullName: formName,
        email: formEmail,
        contactNumber: formPhone,
        address: formAddress,
        touristType: formType,
        companionsCount: formCompanions,
        dateOfVisit: formDate,
        destinations: selectedDests,
      });
      setIsSubmitting(false);
      setStep('payment');
    }, 800);
  };

  const handlePaymentSubmit = () => {
    setIsSubmitting(true);
    setTimeout(() => {
      processPayment(activePaymentMethod);
      setIsSubmitting(false);
      setStep('ticket');
    }, 1000);
  };

  const toggleDestination = (id: string) => {
    setSelectedDests(prev => 
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  const handleDownloadReceipt = () => {
    if (!currentTourist) return;
    const fileContent = `
=============================================
             ECOPASS RECIEPT
         SIPALAY ENVIRONMENTAL PASS
=============================================
Pass ID:      ${currentTourist.id}
Full Name:    ${currentTourist.fullName}
Visit Date:   ${currentTourist.dateOfVisit}
Tourist Type: ${currentTourist.touristType.toUpperCase()}
No. of Pax:   ${currentTourist.companionsCount + 1}
Destinations: ${currentTourist.destinations.map(d => destinations.find(dest => dest.id === d)?.name).join(', ')}
---------------------------------------------
Amount Paid:  ₱${currentTourist.amountPaid}.00 (via ${currentTourist.paymentMethod?.toUpperCase()})
Status:       PAID
Valid Until:  ${currentTourist.dateOfVisit} 11:59 PM
=============================================
Thank you for supporting Sipalay's Environment!
    `;
    
    const blob = new Blob([fileContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `ECOPASS_${currentTourist.id}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  // Run the check-in scan inside the portal
  const triggerScan = () => {
    const passId = selectedScannerPass || (currentTourist ? currentTourist.id : '');
    if (!passId) {
      alert('Please enter or select a valid Ecopass ID to scan.');
      return;
    }
    
    const res = verifyPass(passId, scannerGate);
    setScanResult({
      scanned: true,
      success: res.success,
      message: res.message,
      tourist: res.tourist
    });

    if (res.success && onScanTrigger) {
      onScanTrigger(passId);
    }
  };

  const handleRate = (destId: string, rating: number) => {
    updateDestinationRating(destId, rating);
    setRatedDests(prev => ({ ...prev, [destId]: rating }));
  };

  // Fees calculation helpers
  const feePerPerson = formType === 'domestic' ? 100 : 200;
  const totalPax = formCompanions + 1;
  const computedTotal = feePerPerson * totalPax;

  return (
    <div className="w-[380px] h-[780px] bg-slate-950 rounded-[48px] border-8 border-slate-800 shadow-2xl relative overflow-hidden flex flex-col font-sans select-none ring-4 ring-slate-900/50">
      
      {/* Smartphone Notch & Speaker */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 h-6 w-36 bg-slate-800 rounded-b-2xl z-50 flex items-center justify-around px-4">
        <div className="w-12 h-1 bg-slate-900 rounded-full"></div>
        <div className="w-2.5 h-2.5 bg-slate-900 rounded-full border border-slate-700"></div>
      </div>

      {/* Top Status Bar */}
      <div className="h-10 bg-slate-950 px-6 pt-3 flex justify-between items-center text-[11px] text-gray-400 font-medium tracking-tight z-40">
        <span>9:41 AM</span>
        <div className="flex items-center gap-1.5">
          <span className="text-[9px] bg-brand-600/30 text-brand-400 px-1 rounded-sm border border-brand-500/30">ECO-5G</span>
          <div className="w-5 h-2.5 border border-gray-400 rounded-sm p-0.5 flex items-center">
            <div className="h-full w-[85%] bg-brand-500 rounded-2xs"></div>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 overflow-y-auto bg-gray-50 flex flex-col relative" id="mobile-app-viewport">
        <AnimatePresence mode="wait">
          
          {/* STEP 0: LANDING */}
          {step === 'landing' && (
            <motion.div 
              key="landing"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex-1 flex flex-col relative text-white"
            >
              {/* Background with custom overlay */}
              <div className="absolute inset-0 z-0">
                <img 
                  src={bgImage || 'https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=600&q=80'} 
                  alt="Sipalay Beach" 
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover brightness-[0.45]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-brand-900/90 via-slate-950/40 to-transparent"></div>
              </div>

              {/* Content */}
              <div className="relative z-10 flex-1 flex flex-col justify-between p-6 pt-12">
                
                {/* Logo & Slogan */}
                <div className="text-center mt-6 flex flex-col items-center">
                  <div className="w-16 h-16 bg-white/10 backdrop-blur-md rounded-full flex items-center justify-center border border-white/20 shadow-lg mb-3">
                    <Compass className="w-9 h-9 text-brand-400 animate-spin-slow" />
                  </div>
                  <h1 className="text-3xl font-bold tracking-tight font-display mb-1">
                    ECO<span className="text-brand-400">PASS</span>
                  </h1>
                  <p className="text-[9px] uppercase tracking-[0.2em] text-brand-300 font-semibold mb-3">
                    Sipalay City Portal
                  </p>
                  <p className="text-[11px] text-gray-200 font-normal leading-relaxed max-w-[280px] opacity-90">
                    A QR CODE-BASED ENVIRONMENTAL FEE COLLECTION, VERIFICATION, AND TOURIST DESTINATION RANKING SYSTEM
                  </p>
                </div>

                {/* Footer Section */}
                <div className="flex flex-col gap-3 mb-4">
                  <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/10 text-center mb-2">
                    <p className="text-[11px] font-medium text-brand-200">
                      "Protect Nature. Support Sipalay."
                    </p>
                    <p className="text-[9px] text-gray-300 mt-0.5">
                      Help preserve the Jewel of the Sugar Island
                    </p>
                  </div>

                  <button 
                    id="btn-get-started"
                    onClick={handleStart}
                    className="w-full py-3.5 bg-brand-500 hover:bg-brand-600 text-white rounded-xl font-semibold text-xs tracking-wider uppercase transition shadow-md active:scale-[0.98] flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <span>Get Started</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>

                  <button 
                    id="btn-login-scanner"
                    onClick={() => setStep('scanner')}
                    className="w-full py-3 bg-white/10 hover:bg-white/15 border border-white/20 text-white rounded-xl font-medium text-xs tracking-wide transition active:scale-[0.98] flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <QrCode className="w-3.5 h-3.5 text-brand-400" />
                    <span>Scan & Verify Passes</span>
                  </button>
                </div>
              </div>
            </motion.div>
          )}

          {/* STEP 1: REGISTER */}
          {step === 'register' && (
            <motion.div 
              key="register"
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -50 }}
              className="flex-1 flex flex-col bg-white"
            >
              {/* Back Header */}
              <div className="px-4 py-3 bg-white border-b border-gray-100 flex items-center gap-3">
                <button onClick={() => setStep('landing')} className="p-1 rounded-full hover:bg-gray-100 transition cursor-pointer">
                  <ArrowLeft className="w-4 h-4 text-gray-600" />
                </button>
                <div>
                  <h2 className="text-sm font-semibold text-gray-900">Tourist Registration</h2>
                  <p className="text-[9px] text-gray-500">Step 1 of 3 • Basic Information</p>
                </div>
              </div>

              {/* Form */}
              <form onSubmit={handleRegisterSubmit} className="flex-1 overflow-y-auto p-4 space-y-4">
                
                {/* Full Name */}
                <div className="space-y-1.5">
                  <label className="text-[10px] uppercase tracking-wider font-semibold text-gray-600 flex items-center gap-1">
                    <User className="w-3 h-3 text-brand-600" />
                    <span>Full Name <span className="text-rose-500">*</span></span>
                  </label>
                  <input 
                    type="text" 
                    required
                    value={formName}
                    onChange={e => setFormName(e.target.value)}
                    placeholder="Juan Dela Cruz"
                    className="w-full px-3 py-2 text-xs border border-gray-200 rounded-lg focus:outline-none focus:border-brand-500 text-gray-800 placeholder-gray-400"
                  />
                </div>

                {/* Email Address */}
                <div className="space-y-1.5">
                  <label className="text-[10px] uppercase tracking-wider font-semibold text-gray-600 flex items-center gap-1">
                    <Mail className="w-3 h-3 text-brand-600" />
                    <span>Email Address <span className="text-rose-500">*</span></span>
                  </label>
                  <input 
                    type="email" 
                    required
                    value={formEmail}
                    onChange={e => setFormEmail(e.target.value)}
                    placeholder="juan.delacruz@email.com"
                    className="w-full px-3 py-2 text-xs border border-gray-200 rounded-lg focus:outline-none focus:border-brand-500 text-gray-800 placeholder-gray-400"
                  />
                </div>

                {/* Contact Number */}
                <div className="space-y-1.5">
                  <label className="text-[10px] uppercase tracking-wider font-semibold text-gray-600 flex items-center gap-1">
                    <Phone className="w-3 h-3 text-brand-600" />
                    <span>Contact Number <span className="text-rose-500">*</span></span>
                  </label>
                  <input 
                    type="tel" 
                    required
                    value={formPhone}
                    onChange={e => setFormPhone(e.target.value)}
                    placeholder="0917 123 4567"
                    className="w-full px-3 py-2 text-xs border border-gray-200 rounded-lg focus:outline-none focus:border-brand-500 text-gray-800 placeholder-gray-400"
                  />
                </div>

                {/* Home Address */}
                <div className="space-y-1.5">
                  <label className="text-[10px] uppercase tracking-wider font-semibold text-gray-600 flex items-center gap-1">
                    <MapPin className="w-3 h-3 text-brand-600" />
                    <span>Home Address <span className="text-rose-500">*</span></span>
                  </label>
                  <input 
                    type="text" 
                    required
                    value={formAddress}
                    onChange={e => setFormAddress(e.target.value)}
                    placeholder="Barangay 1, Sipalay City"
                    className="w-full px-3 py-2 text-xs border border-gray-200 rounded-lg focus:outline-none focus:border-brand-500 text-gray-800 placeholder-gray-400"
                  />
                </div>

                {/* Split Row: Tourist Type & Date */}
                <div className="grid grid-cols-2 gap-3">
                  
                  {/* Tourist Type */}
                  <div className="space-y-1.5">
                    <label className="text-[10px] uppercase tracking-wider font-semibold text-gray-600">
                      Tourist Type
                    </label>
                    <select
                      value={formType}
                      onChange={e => setFormType(e.target.value as 'domestic' | 'foreign')}
                      className="w-full px-2.5 py-2 text-xs border border-gray-200 rounded-lg focus:outline-none focus:border-brand-500 bg-white text-gray-800 font-medium"
                    >
                      <option value="domestic">Domestic (₱100)</option>
                      <option value="foreign">Foreign (₱200)</option>
                    </select>
                  </div>

                  {/* Date of Visit */}
                  <div className="space-y-1.5">
                    <label className="text-[10px] uppercase tracking-wider font-semibold text-gray-600 flex items-center gap-1">
                      <Calendar className="w-3 h-3 text-brand-500" />
                      <span>Date of Visit</span>
                    </label>
                    <input 
                      type="date"
                      required
                      value={formDate}
                      onChange={e => setFormDate(e.target.value)}
                      className="w-full px-2 py-1.5 text-xs border border-gray-200 rounded-lg focus:outline-none focus:border-brand-500 text-gray-800"
                    />
                  </div>

                </div>

                {/* Companions Count */}
                <div className="space-y-1.5 bg-gray-50 p-3 rounded-lg border border-gray-100">
                  <div className="flex justify-between items-center mb-1">
                    <label className="text-[10px] uppercase tracking-wider font-semibold text-gray-700 flex items-center gap-1">
                      <Users className="w-3 h-3 text-brand-600" />
                      <span>Number of Companions</span>
                    </label>
                    <span className="text-xs font-bold text-brand-700 bg-brand-50 px-2 py-0.5 rounded-full">
                      {formCompanions}
                    </span>
                  </div>
                  <p className="text-[9px] text-gray-500 mb-2">Companions travel on the same QR Pass</p>
                  <div className="flex items-center gap-3">
                    <button 
                      type="button" 
                      onClick={() => setFormCompanions(prev => Math.max(0, prev - 1))}
                      className="w-8 h-8 rounded-full border border-gray-200 flex items-center justify-center bg-white text-gray-700 font-bold hover:bg-gray-50 transition active:scale-90 cursor-pointer"
                    >
                      -
                    </button>
                    <input 
                      type="range"
                      min="0"
                      max="10"
                      value={formCompanions}
                      onChange={e => setFormCompanions(parseInt(e.target.value))}
                      className="flex-1 accent-brand-600 cursor-pointer"
                    />
                    <button 
                      type="button" 
                      onClick={() => setFormCompanions(prev => Math.min(10, prev + 1))}
                      className="w-8 h-8 rounded-full border border-gray-200 flex items-center justify-center bg-white text-gray-700 font-bold hover:bg-gray-50 transition active:scale-90 cursor-pointer"
                    >
                      +
                    </button>
                  </div>
                </div>

                {/* Sipalay Destinations Multi-select */}
                <div className="space-y-2">
                  <label className="text-[10px] uppercase tracking-wider font-semibold text-gray-600 flex items-center gap-1">
                    <Compass className="w-3.5 h-3.5 text-brand-600" />
                    <span>Select Sipalay Destination/s <span className="text-rose-500">*</span></span>
                  </label>
                  <p className="text-[9px] text-gray-500">Pick the locations you plan to visit</p>
                  
                  <div className="grid grid-cols-1 gap-2 max-h-[140px] overflow-y-auto pr-1">
                    {destinations.map(dest => {
                      const isSelected = selectedDests.includes(dest.id);
                      return (
                        <div 
                          key={dest.id}
                          onClick={() => toggleDestination(dest.id)}
                          className={`p-2 rounded-lg border text-left cursor-pointer transition flex justify-between items-center ${
                            isSelected 
                              ? 'bg-brand-50/70 border-brand-300 text-brand-900 font-medium' 
                              : 'bg-white border-gray-100 hover:border-gray-200 text-gray-700'
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            <div className={`w-3.5 h-3.5 rounded border flex items-center justify-center transition-all ${
                              isSelected ? 'bg-brand-500 border-brand-500 text-white' : 'border-gray-300 bg-white'
                            }`}>
                              {isSelected && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                            </div>
                            <span className="text-xs">{dest.name}</span>
                          </div>
                          <span className="text-[9px] text-gray-400 bg-gray-100 px-1.5 py-0.5 rounded">
                            {dest.category}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Continue Button */}
                <div className="pt-2">
                  <button 
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full py-3 bg-brand-500 hover:bg-brand-600 disabled:bg-brand-400 text-white font-semibold rounded-xl text-xs tracking-wider uppercase transition shadow-md active:scale-95 flex items-center justify-center gap-2 cursor-pointer"
                  >
                    {isSubmitting ? (
                      <span className="inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                    ) : (
                      <>
                        <span>Continue to Payment</span>
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </div>

              </form>
            </motion.div>
          )}

          {/* STEP 2: PAYMENT */}
          {step === 'payment' && currentTourist && (
            <motion.div 
              key="payment"
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -50 }}
              className="flex-1 flex flex-col bg-white"
            >
              {/* Back Header */}
              <div className="px-4 py-3 bg-white border-b border-gray-100 flex items-center gap-3">
                <button onClick={() => setStep('register')} className="p-1 rounded-full hover:bg-gray-100 transition cursor-pointer">
                  <ArrowLeft className="w-4 h-4 text-gray-600" />
                </button>
                <div>
                  <h2 className="text-sm font-semibold text-gray-900">Payment</h2>
                  <p className="text-[9px] text-gray-500">Step 2 of 3 • Environmental Fee</p>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                
                {/* Environmental Fee Summary */}
                <div className="bg-brand-50 border border-brand-200/60 rounded-xl p-4">
                  <h3 className="text-[11px] font-bold text-brand-900 uppercase tracking-wider mb-2">
                    Environmental Fee Summary
                  </h3>
                  <div className="space-y-2 text-xs text-brand-950">
                    <div className="flex justify-between">
                      <span className="text-gray-600 font-normal">Type of Tourist</span>
                      <span className="font-semibold capitalize">{currentTourist.touristType}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600 font-normal">Number of Persons</span>
                      <span className="font-semibold">{currentTourist.companionsCount + 1} Pax</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600 font-normal">Fee per Person</span>
                      <span className="font-semibold">₱{currentTourist.touristType === 'domestic' ? '100.00' : '200.00'}</span>
                    </div>
                    <hr className="border-brand-200/50 my-2" />
                    <div className="flex justify-between items-baseline pt-1">
                      <span className="text-brand-800 font-bold text-xs uppercase">Total Amount</span>
                      <span className="font-black text-lg text-brand-700 font-display">
                        ₱{computedTotal}.00
                      </span>
                    </div>
                  </div>
                </div>

                {/* Destinations list */}
                <div className="bg-gray-50 border border-gray-100 rounded-lg p-3">
                  <span className="text-[9px] font-bold text-gray-400 uppercase tracking-wider">Covered Sites</span>
                  <div className="flex flex-wrap gap-1 mt-1.5">
                    {currentTourist.destinations.map(d => (
                      <span key={d} className="text-[9px] bg-white border border-gray-200 rounded px-1.5 py-0.5 font-medium text-gray-600">
                        {destinations.find(dest => dest.id === d)?.name || d}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Select Payment Method */}
                <div className="space-y-2">
                  <span className="text-[10px] uppercase font-bold tracking-wider text-gray-500">Select Payment Method</span>
                  
                  {/* GCash */}
                  <div 
                    onClick={() => setActivePaymentMethod('gcash')}
                    className={`p-3 rounded-xl border cursor-pointer transition flex items-center justify-between ${
                      activePaymentMethod === 'gcash' 
                        ? 'bg-blue-50/50 border-blue-400 text-blue-900 font-semibold' 
                        : 'bg-white border-gray-200 text-gray-700'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center font-black text-white text-xs uppercase tracking-tight">
                        G
                      </div>
                      <div className="text-left">
                        <p className="text-xs">GCash</p>
                        <p className="text-[9px] text-gray-400 font-normal">Instant collection & auto-verification</p>
                      </div>
                    </div>
                    <div className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                      activePaymentMethod === 'gcash' ? 'border-blue-500' : 'border-gray-300'
                    }`}>
                      {activePaymentMethod === 'gcash' && <div className="w-2.5 h-2.5 rounded-full bg-blue-500" />}
                    </div>
                  </div>

                  {/* Maya */}
                  <div 
                    onClick={() => setActivePaymentMethod('maya')}
                    className={`p-3 rounded-xl border cursor-pointer transition flex items-center justify-between ${
                      activePaymentMethod === 'maya' 
                        ? 'bg-green-50/50 border-green-400 text-green-900 font-semibold' 
                        : 'bg-white border-gray-200 text-gray-700'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-green-500 flex items-center justify-center font-bold text-white text-[10px] tracking-tight leading-none">
                        Maya
                      </div>
                      <div className="text-left">
                        <p className="text-xs">PayMaya</p>
                        <p className="text-[9px] text-gray-400 font-normal">Secure payment via credit/e-wallet</p>
                      </div>
                    </div>
                    <div className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                      activePaymentMethod === 'maya' ? 'border-green-500' : 'border-gray-300'
                    }`}>
                      {activePaymentMethod === 'maya' && <div className="w-2.5 h-2.5 rounded-full bg-green-500" />}
                    </div>
                  </div>

                  {/* Bank Transfer */}
                  <div 
                    onClick={() => setActivePaymentMethod('bank')}
                    className={`p-3 rounded-xl border cursor-pointer transition flex items-center justify-between ${
                      activePaymentMethod === 'bank' 
                        ? 'bg-indigo-50/50 border-indigo-400 text-indigo-900 font-semibold' 
                        : 'bg-white border-gray-200 text-gray-700'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-indigo-800 flex items-center justify-center font-bold text-white text-[11px] leading-none">
                        Bank
                      </div>
                      <div className="text-left">
                        <p className="text-xs">Bank Transfer</p>
                        <p className="text-[9px] text-gray-400 font-normal">All major Philippine banks supported</p>
                      </div>
                    </div>
                    <div className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                      activePaymentMethod === 'bank' ? 'border-indigo-500' : 'border-gray-300'
                    }`}>
                      {activePaymentMethod === 'bank' && <div className="w-2.5 h-2.5 rounded-full bg-indigo-500" />}
                    </div>
                  </div>

                  {/* Cash at Tourism Office */}
                  <div 
                    onClick={() => setActivePaymentMethod('cash')}
                    className={`p-3 rounded-xl border cursor-pointer transition flex items-center justify-between ${
                      activePaymentMethod === 'cash' 
                        ? 'bg-amber-50/50 border-amber-400 text-amber-900 font-semibold' 
                        : 'bg-white border-gray-200 text-gray-700'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-amber-600 flex items-center justify-center font-bold text-white text-[10px] leading-none">
                        Cash
                      </div>
                      <div className="text-left">
                        <p className="text-xs">Pay at Tourism Office</p>
                        <p className="text-[9px] text-gray-400 font-normal">Pay cash in person to verify passport</p>
                      </div>
                    </div>
                    <div className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                      activePaymentMethod === 'cash' ? 'border-amber-500' : 'border-gray-300'
                    }`}>
                      {activePaymentMethod === 'cash' && <div className="w-2.5 h-2.5 rounded-full bg-amber-500" />}
                    </div>
                  </div>

                </div>

                {/* Submit Payment button */}
                <div className="pt-2">
                  <button 
                    onClick={handlePaymentSubmit}
                    disabled={isSubmitting}
                    className="w-full py-3.5 bg-brand-500 hover:bg-brand-600 disabled:bg-brand-400 text-white font-bold rounded-xl text-xs tracking-wider uppercase transition shadow-md active:scale-95 flex items-center justify-center gap-2 cursor-pointer"
                  >
                    {isSubmitting ? (
                      <span className="inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                    ) : (
                      <>
                        <span>Pay ₱{computedTotal}.00 Now</span>
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </div>

              </div>
            </motion.div>
          )}

          {/* STEP 3: TICKET / PASSPORT GENERATION */}
          {step === 'ticket' && currentTourist && (
            <motion.div 
              key="ticket"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="flex-1 flex flex-col bg-slate-900 text-white"
            >
              {/* Back button */}
              <div className="px-4 py-3 border-b border-white/5 flex items-center justify-between">
                <span className="text-xs font-semibold text-brand-400 flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>PAYMENT SUCCESSFUL</span>
                </span>
                <button 
                  onClick={() => setStep('welcome')}
                  className="text-[10px] text-gray-300 bg-white/10 hover:bg-white/15 px-2.5 py-1 rounded transition cursor-pointer"
                >
                  Skip to City
                </button>
              </div>

              {/* Success message */}
              <div className="flex-1 overflow-y-auto p-5 flex flex-col items-center">
                <p className="text-center text-[10px] text-gray-300 max-w-[280px]">
                  Thank you for supporting Sipalay’s environment. Your fee will help preserve our natural heritage.
                </p>

                {/* TICKET CARD VIEW */}
                <div className="w-full bg-white rounded-2xl p-4 text-slate-900 shadow-xl border border-gray-100 my-4 flex flex-col relative">
                  
                  {/* Decorative side cuts for ticket vibe */}
                  <div className="absolute top-[60%] -left-3 w-6 h-6 bg-slate-900 rounded-full border-r border-gray-100"></div>
                  <div className="absolute top-[60%] -right-3 w-6 h-6 bg-slate-900 rounded-full border-l border-gray-100"></div>

                  {/* Header */}
                  <div className="flex justify-between items-start border-b border-dashed border-gray-200 pb-3 mb-3">
                    <div className="text-left">
                      <p className="text-[14px] font-black tracking-tight font-display text-brand-600">ECOPASS</p>
                      <p className="text-[8px] uppercase tracking-wider text-gray-400 font-bold">Sipalay City Environmental Pass</p>
                    </div>
                    <div className="bg-brand-50 px-2 py-0.5 rounded border border-brand-200 text-right">
                      <span className="text-[8px] font-extrabold text-brand-700 tracking-wider">PAID</span>
                    </div>
                  </div>

                  {/* Simulated QR Code */}
                  <div className="flex-1 flex flex-col items-center justify-center py-2 relative">
                    <div className="relative p-2 bg-slate-100 rounded-xl border border-gray-200 shadow-inner flex items-center justify-center">
                      {/* Scanning laser visual effect */}
                      <div className="absolute top-0 left-0 w-full h-[2px] bg-brand-500 animate-bounce shadow-[0_0_10px_#108548] z-10"></div>
                      
                      {/* Generative QR visual representation (A nice robust checkered block) */}
                      <svg width="120" height="120" className="text-slate-900">
                        <rect width="120" height="120" fill="none" />
                        {/* Eye 1 */}
                        <rect x="5" y="5" width="30" height="30" fill="currentColor" rx="2" />
                        <rect x="11" y="11" width="18" height="18" fill="white" />
                        <rect x="15" y="15" width="10" height="10" fill="currentColor" />
                        {/* Eye 2 */}
                        <rect x="85" y="5" width="30" height="30" fill="currentColor" rx="2" />
                        <rect x="91" y="11" width="18" height="18" fill="white" />
                        <rect x="95" y="15" width="10" height="10" fill="currentColor" />
                        {/* Eye 3 */}
                        <rect x="5" y="85" width="30" height="30" fill="currentColor" rx="2" />
                        <rect x="11" y="91" width="18" height="18" fill="white" />
                        <rect x="15" y="95" width="10" height="10" fill="currentColor" />
                        
                        {/* Random QR code pixels block */}
                        <path d="M 45 10 h 5 v 5 h -5 z M 55 5 h 10 v 5 h -10 z M 70 10 h 10 v 5 h -10 z M 40 25 h 10 v 10 h -10 z M 60 20 h 15 v 5 h -15 z M 50 35 h 15 v 10 h -15 z" fill="currentColor" />
                        <path d="M 85 45 h 10 v 5 h -10 z M 105 40 h 10 v 10 h -10 z M 45 55 h 25 v 5 h -25 z M 80 55 h 10 v 10 h -10 z M 95 65 h 20 v 5 h -20 z" fill="currentColor" />
                        <path d="M 10 45 h 15 v 10 h -15 z M 30 50 h 10 v 15 h -10 z M 5 70 h 20 v 5 h -20 z M 40 75 h 15 v 5 h -15 z M 50 90 h 10 v 10 h -10 z" fill="currentColor" />
                        <path d="M 75 80 h 15 v 5 h -15 z M 85 95 h 20 v 5 h -20 z M 70 105 h 25 v 10 h -25 z M 105 105 h 10 v 10 h -10 z" fill="currentColor" />
                      </svg>
                    </div>
                    <span className="text-[10px] font-mono tracking-wider font-semibold text-gray-500 mt-2">
                      {currentTourist.id}
                    </span>
                  </div>

                  {/* Pass details */}
                  <div className="border-t border-gray-100 pt-3 mt-1 text-left text-xs space-y-2">
                    <div className="grid grid-cols-2 gap-2 text-[10px]">
                      <div>
                        <span className="text-gray-400 block font-normal">NAME</span>
                        <span className="font-bold text-gray-800">{currentTourist.fullName}</span>
                      </div>
                      <div>
                        <span className="text-gray-400 block font-normal">DATE OF VISIT</span>
                        <span className="font-bold text-gray-800">{currentTourist.dateOfVisit}</span>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-[10px]">
                      <div>
                        <span className="text-gray-400 block font-normal">VALID UNTIL</span>
                        <span className="font-bold text-brand-600">{currentTourist.dateOfVisit} (11:59 PM)</span>
                      </div>
                      <div>
                        <span className="text-gray-400 block font-normal">NO. OF PERSONS</span>
                        <span className="font-bold text-gray-800">{currentTourist.companionsCount + 1} Pax</span>
                      </div>
                    </div>

                    <div className="text-[9px] border-t border-gray-50 pt-1.5">
                      <span className="text-gray-400 block font-normal">DESTINATIONS</span>
                      <span className="font-semibold text-gray-700 truncate block">
                        {currentTourist.destinations.map(d => destinations.find(dest => dest.id === d)?.name).join(', ')}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Action buttons */}
                <div className="w-full space-y-2">
                  <div className="grid grid-cols-2 gap-2">
                    <button 
                      onClick={handleDownloadReceipt}
                      className="py-2.5 bg-white/10 hover:bg-white/15 border border-white/15 text-white font-medium rounded-xl text-[10px] tracking-wider uppercase transition active:scale-95 flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5 text-brand-400" />
                      <span>Download</span>
                    </button>
                    <button 
                      onClick={() => alert('Saved Pass to Wallet (Offline pass loaded).')}
                      className="py-2.5 bg-brand-500 hover:bg-brand-600 text-white font-bold rounded-xl text-[10px] tracking-wider uppercase transition active:scale-95 flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Smartphone className="w-3.5 h-3.5 text-white" />
                      <span>Save Pass</span>
                    </button>
                  </div>

                  <button 
                    onClick={() => {
                      setSelectedScannerPass(currentTourist.id);
                      setStep('scanner');
                    }}
                    className="w-full py-3 bg-brand-600/30 hover:bg-brand-600/45 border border-brand-500/30 text-brand-300 font-semibold rounded-xl text-xs tracking-wide transition active:scale-[0.98] flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Camera className="w-4 h-4 text-brand-400 animate-pulse" />
                    <span>Go to Verification Gate Simulator</span>
                  </button>

                  <button 
                    onClick={() => setStep('welcome')}
                    className="w-full py-2.5 text-xs text-gray-400 hover:text-white transition underline underline-offset-4 font-normal cursor-pointer text-center block"
                  >
                    Explore Sipalay City
                  </button>
                </div>

              </div>
            </motion.div>
          )}

          {/* STEP 4: SCANNER/VERIFICATION TERMINAL */}
          {step === 'scanner' && (
            <motion.div 
              key="scanner"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="flex-1 flex flex-col bg-slate-950 text-white"
            >
              {/* Back Header */}
              <div className="px-4 py-3 bg-slate-900 border-b border-slate-800 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <QrCode className="w-4 h-4 text-brand-400" />
                  <span className="text-xs font-bold font-display tracking-wide uppercase">Gate Check-in Terminal</span>
                </div>
                <button 
                  onClick={() => setStep('landing')}
                  className="p-1 rounded bg-slate-800 text-gray-400 hover:text-white cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-4 flex flex-col space-y-4">
                
                <p className="text-[10px] text-gray-400 text-center">
                  Simulate scanning QR passes at environmental checkpoint gates.
                </p>

                {/* Gate Selector */}
                <div className="space-y-1.5">
                  <label className="text-[9px] uppercase tracking-wider font-extrabold text-brand-400">Checkpoint Location</label>
                  <select
                    value={scannerGate}
                    onChange={e => setScannerGate(e.target.value)}
                    className="w-full px-2.5 py-1.5 text-xs bg-slate-900 border border-slate-800 rounded-lg text-white font-medium focus:outline-none focus:border-brand-500"
                  >
                    <option value="Tinagong Dagat Main Gate">Tinagong Dagat Main Gate</option>
                    <option value="Sugar Beach Checkpoint">Sugar Beach Checkpoint</option>
                    <option value="Perth Paradise Checkpoint">Perth Paradise Checkpoint</option>
                    <option value="Maricalum Eco-Park Gate">Maricalum Eco-Park Gate</option>
                    <option value="Campomanes Bay Station">Campomanes Bay Station</option>
                  </select>
                </div>

                {/* Simulated Camera Scanner box */}
                <div className="w-full h-48 bg-slate-900 rounded-2xl relative border border-slate-800 flex flex-col items-center justify-center overflow-hidden">
                  
                  {/* Grid overlay for tech look */}
                  <div className="absolute inset-0 bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:16px_16px] opacity-20"></div>

                  {/* Corner brackets */}
                  <div className="absolute top-4 left-4 w-6 h-6 border-t-2 border-l-2 border-brand-400"></div>
                  <div className="absolute top-4 right-4 w-6 h-6 border-t-2 border-r-2 border-brand-400"></div>
                  <div className="absolute bottom-4 left-4 w-6 h-6 border-b-2 border-l-2 border-brand-400"></div>
                  <div className="absolute bottom-4 right-4 w-6 h-6 border-b-2 border-r-2 border-brand-400"></div>

                  {!scanResult?.scanned ? (
                    <div className="flex flex-col items-center z-10 gap-3">
                      <QrCode className="w-12 h-12 text-brand-500 animate-pulse" />
                      <div className="text-center">
                        <span className="text-[11px] font-bold tracking-wide text-gray-200">SCANNING ACTIVE</span>
                        <p className="text-[9px] text-gray-400">Point QR Code at scanner camera</p>
                      </div>
                      <div className="w-1/2 h-[2px] bg-brand-500 animate-bounce absolute z-10"></div>
                    </div>
                  ) : (
                    <div className={`flex flex-col items-center z-10 p-4 text-center space-y-2 ${
                      scanResult.success ? 'text-green-400' : 'text-rose-400'
                    }`}>
                      <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
                        scanResult.success ? 'bg-green-500/20 text-green-400' : 'bg-rose-500/20 text-rose-400'
                      }`}>
                        {scanResult.success ? <ShieldCheck className="w-7 h-7" /> : <Info className="w-7 h-7" />}
                      </div>
                      <div>
                        <p className="text-xs font-extrabold uppercase font-display tracking-widest">
                          {scanResult.success ? 'VALID PASS APPROVED' : 'ACCESS DENIED'}
                        </p>
                        <p className="text-[9px] text-gray-300 font-normal max-w-[220px] mt-1">{scanResult.message}</p>
                      </div>
                    </div>
                  )}
                </div>

                {/* Pass Selector / Input */}
                <div className="space-y-1.5 bg-slate-900 border border-slate-800 p-3 rounded-xl">
                  <label className="text-[9px] uppercase tracking-wider font-extrabold text-brand-400">Select Pass to Scan</label>
                  
                  {/* Select dropdown of registered tourists in DB */}
                  <select
                    value={selectedScannerPass}
                    onChange={e => {
                      setSelectedScannerPass(e.target.value);
                      setScanResult(null); // Clear previous
                    }}
                    className="w-full px-2.5 py-2 text-xs bg-slate-950 border border-slate-800 rounded-lg text-white font-medium focus:outline-none focus:border-brand-500"
                  >
                    <option value="">-- Choose Tourist Pass --</option>
                    {tourists.map(t => (
                      <option key={t.id} value={t.id}>
                        {t.fullName} ({t.id}) - {t.paymentStatus.toUpperCase()}
                      </option>
                    ))}
                  </select>

                  <div className="flex items-center gap-2 pt-1">
                    <span className="text-[8px] text-gray-500">OR type invalid pass for test:</span>
                    <button 
                      onClick={() => {
                        setSelectedScannerPass('ECP-INVALID-999');
                        setScanResult(null);
                      }}
                      className="text-[8px] text-rose-400 bg-rose-500/10 px-2 py-0.5 rounded border border-rose-500/20 hover:bg-rose-500/20 cursor-pointer"
                    >
                      Use Invalid ID
                    </button>
                  </div>
                </div>

                {/* Trigger Scan Button */}
                <button 
                  onClick={triggerScan}
                  className="w-full py-3 bg-brand-500 hover:bg-brand-600 font-bold rounded-xl text-xs tracking-wider uppercase transition shadow-md active:scale-95 flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Camera className="w-4 h-4" />
                  <span>Simulate Scanner Check-In</span>
                </button>

                {/* Reset or explore buttons */}
                {scanResult?.scanned && (
                  <button 
                    onClick={() => setScanResult(null)}
                    className="w-full py-2 bg-slate-900 hover:bg-slate-850 border border-slate-800 text-gray-300 font-medium rounded-xl text-[10px] uppercase tracking-wide transition flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Reset / Scan Another</span>
                  </button>
                )}

                {scanResult?.success && scanResult.tourist && (
                  <button 
                    onClick={() => {
                      setCurrentTourist(scanResult.tourist || null);
                      setStep('welcome');
                    }}
                    className="w-full py-2.5 bg-brand-900/50 hover:bg-brand-850/60 text-brand-300 font-semibold border border-brand-800 rounded-xl text-xs transition flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <span>Enter Sipalay Tourism Hub</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                )}

              </div>
            </motion.div>
          )}

          {/* STEP 5: WELCOME TO SIPALAY CITY */}
          {step === 'welcome' && (
            <motion.div 
              key="welcome"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -30 }}
              className="flex-1 flex flex-col bg-white"
            >
              {/* Sipalay City Header Background */}
              <div className="h-32 bg-slate-950 relative overflow-hidden flex items-end p-4">
                <img 
                  src={bgImage || 'https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=600&q=80'} 
                  alt="Sipalay" 
                  referrerPolicy="no-referrer"
                  className="absolute inset-0 w-full h-full object-cover brightness-[0.5]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-white via-transparent to-transparent"></div>
                
                <div className="relative z-10 text-left text-white mb-1">
                  <span className="text-[8px] uppercase font-bold tracking-widest text-brand-300">Welcome to</span>
                  <h2 className="text-xl font-black font-display leading-tight tracking-tight text-white drop-shadow">
                    SIPALAY CITY!
                  </h2>
                </div>
              </div>

              {/* Thank you note */}
              <div className="p-4 space-y-4 flex-1 overflow-y-auto">
                <div className="bg-brand-50 rounded-xl p-3 border border-brand-200/50 text-center">
                  <p className="text-[11px] text-brand-950 font-medium">
                    Thank you for being an eco-responsible traveler! Your environmental contribution ensures Sipalay stays pristine.
                  </p>
                </div>

                {/* Explorer list of destinations */}
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] uppercase font-extrabold tracking-wide text-gray-500">Explore Sipalay Spots</span>
                    <span className="text-[9px] text-gray-400">Ranked by visits</span>
                  </div>

                  <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1">
                    {destinations.map((dest, idx) => {
                      const userRating = ratedDests[dest.id] || 0;
                      return (
                        <div key={dest.id} className="bg-white border border-gray-150 rounded-xl overflow-hidden p-2.5 flex gap-3 hover:shadow-sm transition">
                          <img 
                            src={dest.image} 
                            alt={dest.name} 
                            referrerPolicy="no-referrer"
                            className="w-16 h-16 rounded-lg object-cover bg-gray-100 flex-shrink-0"
                          />
                          <div className="flex-1 text-left min-w-0">
                            <div className="flex justify-between items-baseline">
                              <h4 className="text-xs font-bold text-gray-900 truncate">{dest.name}</h4>
                              <span className="text-[9px] font-bold text-brand-700 bg-brand-50 px-1 rounded">
                                #{idx + 1}
                              </span>
                            </div>
                            <p className="text-[9px] text-gray-400 truncate mt-0.5">{dest.description}</p>
                            
                            {/* Stars rating dynamic simulation */}
                            <div className="flex items-center justify-between mt-2">
                              <div className="flex items-center gap-1 text-[10px] text-gray-600 font-semibold">
                                <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-400" />
                                <span>{dest.rating}</span>
                                <span className="text-[8px] text-gray-400 font-normal">({dest.visits} visits)</span>
                              </div>

                              {/* Interactive Rating submission */}
                              <div className="flex gap-0.5">
                                {[1, 2, 3, 4, 5].map((star) => (
                                  <button
                                    key={star}
                                    onClick={() => handleRate(dest.id, star)}
                                    className="p-0.5 hover:scale-115 transition cursor-pointer"
                                  >
                                    <Star className={`w-2.5 h-2.5 ${
                                      star <= (userRating || Math.floor(dest.rating))
                                        ? 'text-amber-500 fill-amber-400'
                                        : 'text-gray-200'
                                    }`} />
                                  </button>
                                ))}
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Footer buttons */}
                <div className="pt-2 space-y-2">
                  {currentTourist ? (
                    <button 
                      onClick={() => setStep('ticket')}
                      className="w-full py-2.5 bg-brand-500 hover:bg-brand-600 text-white font-bold rounded-xl text-xs tracking-wider uppercase transition shadow-md active:scale-95 flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <QrCode className="w-3.5 h-3.5" />
                      <span>View My ECOPASS</span>
                    </button>
                  ) : (
                    <button 
                      onClick={() => setStep('register')}
                      className="w-full py-2.5 bg-brand-500 hover:bg-brand-600 text-white font-bold rounded-xl text-xs tracking-wider uppercase transition shadow-md active:scale-95 flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <User className="w-3.5 h-3.5" />
                      <span>Register for ECOPASS</span>
                    </button>
                  )}

                  <button 
                    onClick={() => {
                      resetTouristFlow();
                      setStep('landing');
                    }}
                    className="w-full py-2 text-[10px] text-gray-500 hover:text-gray-800 transition text-center block"
                  >
                    Logout / Register New Traveler
                  </button>
                </div>

              </div>
            </motion.div>
          )}

        </AnimatePresence>
      </div>

      {/* Navigation Bar/Home Button */}
      <div className="h-10 bg-slate-950 flex items-center justify-center relative">
        <div 
          onClick={() => {
            if (step !== 'landing') {
              if (confirm('Go back to Landing page? Any active registration form state will be reset.')) {
                setStep('landing');
              }
            }
          }}
          className="w-24 h-1 bg-slate-800 rounded-full hover:bg-gray-600 transition cursor-pointer"
        ></div>
      </div>

    </div>
  );
};

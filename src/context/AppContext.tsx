/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { createContext, useContext, useState, useEffect } from 'react';
import { 
  Tourist, 
  VerificationLog, 
  Destination, 
  INITIAL_DESTINATIONS, 
  INITIAL_TOURISTS, 
  INITIAL_VERIFICATION_LOGS 
} from '../types';

interface AppContextType {
  tourists: Tourist[];
  verificationLogs: VerificationLog[];
  destinations: Destination[];
  currentTourist: Tourist | null;
  setCurrentTourist: (tourist: Tourist | null) => void;
  registerTourist: (touristData: Omit<Tourist, 'id' | 'paymentStatus' | 'amountPaid' | 'registeredAt' | 'verificationStatus' | 'paymentMethod'>) => Tourist;
  processPayment: (paymentMethod: Tourist['paymentMethod']) => void;
  verifyPass: (passId: string, location: string) => { success: boolean; message: string; tourist?: Tourist };
  resetTouristFlow: () => void;
  updateDestinationRating: (destId: string, newRating: number) => void;
  addMockDataPoint: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [tourists, setTourists] = useState<Tourist[]>(() => {
    const saved = localStorage.getItem('ecopass_tourists');
    return saved ? JSON.parse(saved) : INITIAL_TOURISTS;
  });

  const [verificationLogs, setVerificationLogs] = useState<VerificationLog[]>(() => {
    const saved = localStorage.getItem('ecopass_verification_logs');
    return saved ? JSON.parse(saved) : INITIAL_VERIFICATION_LOGS;
  });

  const [destinations, setDestinations] = useState<Destination[]>(() => {
    const saved = localStorage.getItem('ecopass_destinations');
    return saved ? JSON.parse(saved) : INITIAL_DESTINATIONS;
  });

  const [currentTourist, setCurrentTourist] = useState<Tourist | null>(() => {
    const saved = localStorage.getItem('ecopass_current_tourist');
    return saved ? JSON.parse(saved) : null;
  });

  useEffect(() => {
    localStorage.setItem('ecopass_tourists', JSON.stringify(tourists));
  }, [tourists]);

  useEffect(() => {
    localStorage.setItem('ecopass_verification_logs', JSON.stringify(verificationLogs));
  }, [verificationLogs]);

  useEffect(() => {
    localStorage.setItem('ecopass_destinations', JSON.stringify(destinations));
  }, [destinations]);

  useEffect(() => {
    if (currentTourist) {
      localStorage.setItem('ecopass_current_tourist', JSON.stringify(currentTourist));
    } else {
      localStorage.removeItem('ecopass_current_tourist');
    }
  }, [currentTourist]);

  // Tourist Registration Function
  const registerTourist = (touristData: Omit<Tourist, 'id' | 'paymentStatus' | 'amountPaid' | 'registeredAt' | 'verificationStatus' | 'paymentMethod'>) => {
    // Generate pass ID in format ECP-YYMMDD-XXXXXX
    const today = new Date();
    const yy = today.getFullYear().toString().slice(-2);
    const mm = String(today.getMonth() + 1).padStart(2, '0');
    const dd = String(today.getDate()).padStart(2, '0');
    const randomNum = String(Math.floor(100000 + Math.random() * 900000)).slice(-6);
    const id = `ECP-${yy}${mm}${dd}-${randomNum}`;

    const newTourist: Tourist = {
      ...touristData,
      id,
      paymentMethod: null,
      paymentStatus: 'pending',
      amountPaid: 0,
      registeredAt: today.toISOString(),
      verificationStatus: 'not_verified'
    };

    setTourists(prev => [newTourist, ...prev]);
    setCurrentTourist(newTourist);
    return newTourist;
  };

  // Payment Processing
  const processPayment = (paymentMethod: Tourist['paymentMethod']) => {
    if (!currentTourist) return;

    // Calculate environmental fee: Domestic P100.00, Foreign P200.00
    const feePerPerson = currentTourist.touristType === 'domestic' ? 100 : 200;
    const totalPersons = currentTourist.companionsCount + 1;
    const amountPaid = feePerPerson * totalPersons;

    const updatedTourist: Tourist = {
      ...currentTourist,
      paymentMethod,
      paymentStatus: 'paid',
      amountPaid,
    };

    // Update global list
    setTourists(prev => prev.map(t => t.id === currentTourist.id ? updatedTourist : t));
    
    // Update destination revenue stats
    setDestinations(prevDests => 
      prevDests.map(dest => {
        if (updatedTourist.destinations.includes(dest.id)) {
          // Attribute a proportional share of the revenue to each selected destination
          const proportionalRevenue = amountPaid / updatedTourist.destinations.length;
          return {
            ...dest,
            revenue: dest.revenue + proportionalRevenue
          };
        }
        return dest;
      })
    );

    setCurrentTourist(updatedTourist);
  };

  // QR Code Verification / Check-in Scanner simulation
  const verifyPass = (passId: string, location: string) => {
    const cleanedPassId = passId.trim();
    const tourist = tourists.find(t => t.id === cleanedPassId);
    const timestamp = new Date().toISOString();

    if (!tourist) {
      const failedLog: VerificationLog = {
        id: `VLOG-${Date.now()}`,
        passId: cleanedPassId,
        touristName: 'Unknown Visitor',
        scannedAt: timestamp,
        location,
        status: 'failed',
        errorMessage: 'Invalid Pass ID (Not found in database)'
      };
      setVerificationLogs(prev => [failedLog, ...prev]);
      return { success: false, message: 'Invalid Pass ID. This pass was not found in our registry.' };
    }

    if (tourist.paymentStatus !== 'paid') {
      const failedLog: VerificationLog = {
        id: `VLOG-${Date.now()}`,
        passId: cleanedPassId,
        touristName: tourist.fullName,
        scannedAt: timestamp,
        location,
        status: 'failed',
        errorMessage: 'Environmental fee unpaid'
      };
      setVerificationLogs(prev => [failedLog, ...prev]);
      return { success: false, message: `Access denied. The environmental fee of ₱${tourist.companionsCount * 100 + 100}.00 has not been paid yet.`, tourist };
    }

    // Success scan
    const updatedTourist: Tourist = {
      ...tourist,
      verificationStatus: 'verified'
    };

    // Update state lists
    setTourists(prev => prev.map(t => t.id === cleanedPassId ? updatedTourist : t));

    // Update current tourist if it matches
    if (currentTourist && currentTourist.id === cleanedPassId) {
      setCurrentTourist(updatedTourist);
    }

    const successLog: VerificationLog = {
      id: `VLOG-${Date.now()}`,
      passId: cleanedPassId,
      touristName: tourist.fullName,
      scannedAt: timestamp,
      location,
      status: 'success',
      errorMessage: null
    };

    setVerificationLogs(prev => [successLog, ...prev]);

    // Update visits count of selected destinations
    setDestinations(prevDests => 
      prevDests.map(dest => {
        if (tourist.destinations.includes(dest.id)) {
          return {
            ...dest,
            visits: dest.visits + (tourist.companionsCount + 1) // Count primary tourist + all companions
          };
        }
        return dest;
      })
    );

    return { success: true, message: 'VALID PASS. Entry Approved!', tourist: updatedTourist };
  };

  const resetTouristFlow = () => {
    setCurrentTourist(null);
  };

  const updateDestinationRating = (destId: string, newRating: number) => {
    setDestinations(prev => prev.map(dest => {
      if (dest.id === destId) {
        // Average old rating and new rating slightly for realism
        const calculatedRating = parseFloat(((dest.rating * 9 + newRating) / 10).toFixed(1));
        return {
          ...dest,
          rating: calculatedRating
        };
      }
      return dest;
    }));
  };

  const addMockDataPoint = () => {
    // Helper to inject a random tourist to spice up the admin charts
    const names = ['Emma Watson', 'Liam Neeson', 'Jane Doe', 'Michael Jordan', 'Sofia Vergara', 'David Beckham'];
    const addresses = ['Iloilo City', 'Cebu City', 'San Carlos', 'Manila', 'Davao', 'Dumaguete'];
    const types: ('domestic' | 'foreign')[] = ['domestic', 'foreign'];
    const destOptions = ['tinagong-dagat', 'sugar-beach', 'perth-paradise', 'maricalum-eco-park', 'campomanes-bay'];

    const randomName = names[Math.floor(Math.random() * names.length)];
    const randomAddress = addresses[Math.floor(Math.random() * addresses.length)];
    const randomType = types[Math.floor(Math.random() * types.length)];
    const randomCompanions = Math.floor(Math.random() * 5);
    const randomDests = [destOptions[Math.floor(Math.random() * destOptions.length)]];
    if (Math.random() > 0.5) {
      randomDests.push(destOptions[Math.floor(Math.random() * destOptions.length)]);
    }

    const today = new Date();
    const yy = today.getFullYear().toString().slice(-2);
    const mm = String(today.getMonth() + 1).padStart(2, '0');
    const dd = String(today.getDate()).padStart(2, '0');
    const id = `ECP-${yy}${mm}${dd}-${Math.floor(100000 + Math.random() * 900000)}`;

    const fee = randomType === 'domestic' ? 100 : 200;
    const amount = fee * (randomCompanions + 1);

    const newTourist: Tourist = {
      id,
      fullName: randomName,
      email: `${randomName.toLowerCase().replace(' ', '.')}@email.com`,
      contactNumber: '0917' + Math.floor(1000000 + Math.random() * 9000000),
      address: randomAddress,
      touristType: randomType,
      companionsCount: randomCompanions,
      dateOfVisit: today.toISOString().split('T')[0],
      destinations: Array.from(new Set(randomDests)),
      paymentMethod: Math.random() > 0.5 ? 'gcash' : 'maya',
      paymentStatus: 'paid',
      amountPaid: amount,
      registeredAt: today.toISOString(),
      verificationStatus: Math.random() > 0.4 ? 'verified' : 'not_verified'
    };

    setTourists(prev => [newTourist, ...prev]);

    // Also update destination visits and revenue if verified/paid
    setDestinations(prevDests => 
      prevDests.map(dest => {
        if (newTourist.destinations.includes(dest.id)) {
          const addedVisits = newTourist.verificationStatus === 'verified' ? (newTourist.companionsCount + 1) : 0;
          const addedRevenue = amount / newTourist.destinations.length;
          return {
            ...dest,
            visits: dest.visits + addedVisits,
            revenue: dest.revenue + addedRevenue
          };
        }
        return dest;
      })
    );

    if (newTourist.verificationStatus === 'verified') {
      const scanLocation = newTourist.destinations[0] === 'tinagong-dagat' ? 'Tinagong Dagat Main Gate' : 'Sugar Beach Entry Checkpoint';
      const newLog: VerificationLog = {
        id: `VLOG-${Date.now()}`,
        passId: id,
        touristName: randomName,
        scannedAt: today.toISOString(),
        location: scanLocation,
        status: 'success',
        errorMessage: null
      };
      setVerificationLogs(prev => [newLog, ...prev]);
    }
  };

  return (
    <AppContext.Provider value={{
      tourists,
      verificationLogs,
      destinations,
      currentTourist,
      setCurrentTourist,
      registerTourist,
      processPayment,
      verifyPass,
      resetTouristFlow,
      updateDestinationRating,
      addMockDataPoint
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};

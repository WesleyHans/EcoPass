/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Tourist {
  id: string; // e.g. ECP-240515-000123
  fullName: string;
  email: string;
  contactNumber: string;
  address: string;
  touristType: 'domestic' | 'foreign';
  companionsCount: number; // actual companion count (excluding primary, so total persons = companionsCount + 1)
  dateOfVisit: string; // YYYY-MM-DD
  destinations: string[]; // Destination IDs
  paymentMethod: 'gcash' | 'maya' | 'bank' | 'cash' | null;
  paymentStatus: 'pending' | 'paid';
  amountPaid: number;
  registeredAt: string; // ISO timestamp
  verificationStatus: 'not_verified' | 'verified';
}

export interface VerificationLog {
  id: string;
  passId: string;
  touristName: string;
  scannedAt: string; // ISO timestamp
  location: string;
  status: 'success' | 'failed';
  errorMessage: string | null;
}

export interface Destination {
  id: string;
  name: string;
  description: string;
  visits: number;
  revenue: number;
  rating: number;
  image: string;
  category: string;
}

export interface DailyArrival {
  date: string; // May 1, May 2...
  thisPeriod: number;
  lastPeriod: number;
}

// Initial seed data for destinations matching the reference image
export const INITIAL_DESTINATIONS: Destination[] = [
  {
    id: 'tinagong-dagat',
    name: 'Tinagong Dagat',
    description: 'A hidden sea of limestone islets, serene brackish waters, and wooden footbridges connecting scenic viewpoints.',
    visits: 990,
    revenue: 99000,
    rating: 4.8,
    image: 'https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=600&q=80',
    category: 'Lagoon & Islets'
  },
  {
    id: 'sugar-beach',
    name: 'Sugar Beach',
    description: 'A long stretch of fine, sweet brown sand perfect for dramatic sunsets, beach volleyball, and relaxing beachside resorts.',
    visits: 645,
    revenue: 64500,
    rating: 4.6,
    image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=600&q=80',
    category: 'Sandy Beach'
  },
  {
    id: 'perth-paradise',
    name: 'Perth Paradise Resort',
    description: 'Famous for its hilltop infinity pool offering breathtaking, unobstructed panoramic views of Sipalay’s islets.',
    visits: 410,
    revenue: 41000,
    rating: 4.5,
    image: 'https://images.unsplash.com/photo-1571003123894-1f0594d2b5d9?auto=format&fit=crop&w=600&q=80',
    category: 'Hilltop Resort'
  },
  {
    id: 'maricalum-eco-park',
    name: 'Maricalum Eco-Park',
    description: 'A sanctuary dedicated to preserving Sipalay’s rich mangrove forests, marine biodiversity, and coastal ecology.',
    visits: 430,
    revenue: 43000,
    rating: 4.0,
    image: 'https://images.unsplash.com/photo-1516026672322-bc52d61a55d5?auto=format&fit=crop&w=600&q=80',
    category: 'Mangrove Reserve'
  },
  {
    id: 'campomanes-bay',
    name: 'Campomanes Bay',
    description: 'A deep harbor popular for diving, snorkeling shipwreck sites, and exciting jet-ski or kayak watersports.',
    visits: 230,
    revenue: 23000,
    rating: 4.2,
    image: 'https://images.unsplash.com/photo-1519046904884-53103b34b206?auto=format&fit=crop&w=600&q=80',
    category: 'Bay & Diving'
  },
];

// Initial seed data for tourists (registered around May 1 - May 15, 2024 to match the dashboard)
export const INITIAL_TOURISTS: Tourist[] = [
  {
    id: 'ECP-240515-000123',
    fullName: 'Juan Dela Cruz',
    email: 'juan.delacruz@email.com',
    contactNumber: '0917 123 4567',
    address: 'Barangay 1, Sipalay City',
    touristType: 'domestic',
    companionsCount: 2, // 3 persons total ( Juan + 2 companions)
    dateOfVisit: '2024-05-15',
    destinations: ['tinagong-dagat', 'sugar-beach'],
    paymentMethod: 'gcash',
    paymentStatus: 'paid',
    amountPaid: 300,
    registeredAt: '2024-05-14T09:30:00Z',
    verificationStatus: 'verified',
  },
  {
    id: 'ECP-240514-000098',
    fullName: 'Sarah Jenkins',
    email: 'sarah.j@travel.com',
    contactNumber: '+1 415 889 2311',
    address: 'California, USA',
    touristType: 'foreign',
    companionsCount: 0, // 1 person total
    dateOfVisit: '2024-05-14',
    destinations: ['perth-paradise'],
    paymentMethod: 'bank',
    paymentStatus: 'paid',
    amountPaid: 200, // foreign fee is higher (e.g. 200 per person)
    registeredAt: '2024-05-13T14:22:00Z',
    verificationStatus: 'verified',
  },
  {
    id: 'ECP-240512-000084',
    fullName: 'Maria Santos',
    email: 'maria.santos@gmail.com',
    contactNumber: '0918 998 2234',
    address: 'Bacolod City, Negros Occidental',
    touristType: 'domestic',
    companionsCount: 4, // 5 persons total
    dateOfVisit: '2024-05-12',
    destinations: ['tinagong-dagat', 'maricalum-eco-park'],
    paymentMethod: 'gcash',
    paymentStatus: 'paid',
    amountPaid: 500,
    registeredAt: '2024-05-11T08:15:00Z',
    verificationStatus: 'verified',
  },
  {
    id: 'ECP-240511-000072',
    fullName: 'Kenji Sato',
    email: 'kenji.sato@nihon.jp',
    contactNumber: '+81 90 1234 5678',
    address: 'Tokyo, Japan',
    touristType: 'foreign',
    companionsCount: 1, // 2 persons total
    dateOfVisit: '2024-05-11',
    destinations: ['campomanes-bay', 'sugar-beach'],
    paymentMethod: 'maya',
    paymentStatus: 'paid',
    amountPaid: 400, // 2 x 200 foreign
    registeredAt: '2024-05-10T11:45:00Z',
    verificationStatus: 'verified',
  },
  {
    id: 'ECP-240510-000060',
    fullName: 'Alex Gonzaga',
    email: 'alex.g@vlog.ph',
    contactNumber: '0922 456 7890',
    address: 'Manila, Metro Manila',
    touristType: 'domestic',
    companionsCount: 9, // 10 persons total
    dateOfVisit: '2024-05-10',
    destinations: ['sugar-beach', 'perth-paradise', 'tinagong-dagat'],
    paymentMethod: 'gcash',
    paymentStatus: 'paid',
    amountPaid: 1000, // 10 x 100 domestic
    registeredAt: '2024-05-09T16:05:00Z',
    verificationStatus: 'verified',
  },
  {
    id: 'ECP-240515-000124',
    fullName: 'Patricia Lim',
    email: 'pat.lim@gmail.com',
    contactNumber: '0915 222 3344',
    address: 'Cebu City, Cebu',
    touristType: 'domestic',
    companionsCount: 1, // 2 persons total
    dateOfVisit: '2024-05-15',
    destinations: ['tinagong-dagat'],
    paymentMethod: null,
    paymentStatus: 'pending',
    amountPaid: 0,
    registeredAt: '2024-05-15T02:10:00Z',
    verificationStatus: 'not_verified',
  },
  {
    id: 'ECP-240515-000125',
    fullName: 'Robert Miller',
    email: 'robert.m@corp.org',
    contactNumber: '+44 7911 123456',
    address: 'London, UK',
    touristType: 'foreign',
    companionsCount: 2, // 3 persons total
    dateOfVisit: '2024-05-16',
    destinations: ['sugar-beach'],
    paymentMethod: 'maya',
    paymentStatus: 'pending',
    amountPaid: 0,
    registeredAt: '2024-05-15T06:40:00Z',
    verificationStatus: 'not_verified',
  }
];

// Seed verification logs matching the dashboard
export const INITIAL_VERIFICATION_LOGS: VerificationLog[] = [
  {
    id: 'VLOG-001',
    passId: 'ECP-240515-000123',
    touristName: 'Juan Dela Cruz',
    scannedAt: '2024-05-15T09:45:00Z',
    location: 'Tinagong Dagat Main Gate',
    status: 'success',
    errorMessage: null,
  },
  {
    id: 'VLOG-002',
    passId: 'ECP-240514-000098',
    touristName: 'Sarah Jenkins',
    scannedAt: '2024-05-14T10:15:00Z',
    location: 'Perth Paradise Resort Checkpoint',
    status: 'success',
    errorMessage: null,
  },
  {
    id: 'VLOG-003',
    passId: 'ECP-240512-000084',
    touristName: 'Maria Santos',
    scannedAt: '2024-05-12T08:30:00Z',
    location: 'Tinagong Dagat Main Gate',
    status: 'success',
    errorMessage: null,
  },
  {
    id: 'VLOG-004',
    passId: 'ECP-240511-000072',
    touristName: 'Kenji Sato',
    scannedAt: '2024-05-11T13:00:00Z',
    location: 'Campomanes Bay Office',
    status: 'success',
    errorMessage: null,
  },
  {
    id: 'VLOG-005',
    passId: 'ECP-240510-000060',
    touristName: 'Alex Gonzaga',
    scannedAt: '2024-05-10T10:00:00Z',
    location: 'Sugar Beach Entry Checkpoint',
    status: 'success',
    errorMessage: null,
  },
  {
    id: 'VLOG-006',
    passId: 'ECP-INVALID-999',
    touristName: 'Unknown Visitor',
    scannedAt: '2024-05-15T11:20:00Z',
    location: 'Tinagong Dagat Main Gate',
    status: 'failed',
    errorMessage: 'Pass ID does not exist or expired',
  },
];

// Seeding the arrival stats for the Recharts line chart
export const INITIAL_ARRIVALS: DailyArrival[] = [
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

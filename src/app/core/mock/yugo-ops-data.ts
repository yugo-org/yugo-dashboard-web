export interface YugoOperatorRecord {
  id: string;
  orgName: string;
  contactPerson: string;
  phone: string;
  email: string;
  address?: string;
  status: 'ACTIVE' | 'PENDING' | 'SUSPENDED';
  createdAt?: string;
}

export interface YugoRouteRecord {
  id: number;
  routeNumber: string;
  name: string;
  originStop: string;
  destinationStop: string;
  stopCount: number;
  farePerKm: number;
  operatorId: string;
  status: 'ACTIVE' | 'INACTIVE';
}

export interface YugoStopRecord {
  id: number;
  name: string;
  lat?: number;
  lon?: number;
}

export interface YugoTripRecord {
  id: string;
  userId: string;
  conductorId: string;
  routeId: number;
  boardStopId: number;
  alightStopId: number;
  fare: number;
  boardedAt: string;
  alightedAt?: string;
  status: 'COMPLETED' | 'PENDING' | 'FAILED';
}

export interface YugoTransactionRecord {
  id: string;
  userId: string;
  type: 'TOP_UP' | 'FARE_DEDUCTION' | 'REFUND';
  amountNpr: number;
  routeId?: number;
  khaltiTxnId?: string;
  createdAt: string;
}

export interface YugoBusRecord {
  busId: string;
  routeId: number;
  speedKmh: number;
  headingDeg: number;
  batteryPct: number;
  updatedAt: string;
}

export interface YugoUserRecord {
  id: string;
  name: string;
  phone: string;
  email: string;
  role: 'PASSENGER' | 'CONDUCTOR';
  userType: 'REGULAR' | 'STUDENT' | 'ELDERLY';
  walletBalance: number;
  createdAt?: string;
}

export const YUGO_OPERATORS: YugoOperatorRecord[] = [
  {
    id: '1',
    orgName: 'Sajha Yatayat',
    contactPerson: 'Ram Prasad Sharma',
    phone: '+977-1-5970888',
    email: 'contact@sajhayatayat.com',
    address: 'Kathmandu, Nepal',
    status: 'ACTIVE',
    createdAt: '2024-01-15T10:00:00Z',
  },
  {
    id: '2',
    orgName: 'Kantipur Yatayat',
    contactPerson: 'Hari Singh',
    phone: '+977-1-4265432',
    email: 'contact@kantipur.com',
    address: 'Kathmandu, Nepal',
    status: 'ACTIVE',
    createdAt: '2024-01-16T10:00:00Z',
  },
  {
    id: '3',
    orgName: 'Green Bus Service',
    contactPerson: 'Bikram Thapa',
    phone: '+977-1-5555555',
    email: 'contact@greenbus.com',
    address: 'Kathmandu, Nepal',
    status: 'ACTIVE',
    createdAt: '2024-01-17T10:00:00Z',
  },
  {
    id: '4',
    orgName: 'Metro Bus Line',
    contactPerson: 'Priya Sharma',
    phone: '+977-1-6666666',
    email: 'contact@metrobus.com',
    address: 'Kathmandu, Nepal',
    status: 'ACTIVE',
    createdAt: '2024-01-18T10:00:00Z',
  },
  {
    id: '5',
    orgName: 'City Transit',
    contactPerson: 'Deepak Poudel',
    phone: '+977-1-7777777',
    email: 'contact@citytransit.com',
    address: 'Kathmandu, Nepal',
    status: 'PENDING',
    createdAt: '2024-01-19T10:00:00Z',
  },
];

export const YUGO_ROUTES: YugoRouteRecord[] = [
  { id: 1, routeNumber: 'KTM-001', name: 'Ratna Park to Koteshwor', originStop: 'Ratna Park', destinationStop: 'Koteshwor', stopCount: 12, farePerKm: 2.5, operatorId: '1', status: 'ACTIVE' },
  { id: 2, routeNumber: 'KTM-002', name: 'Kalanki to Maitighar', originStop: 'Kalanki', destinationStop: 'Maitighar', stopCount: 15, farePerKm: 2.8, operatorId: '1', status: 'ACTIVE' },
  { id: 3, routeNumber: 'KTM-003', name: 'Sundhara to Bharatpur', originStop: 'Sundhara', destinationStop: 'Bharatpur', stopCount: 18, farePerKm: 3.0, operatorId: '2', status: 'ACTIVE' },
  { id: 4, routeNumber: 'KTM-004', name: 'Bhaktapur to Kathmandu', originStop: 'Bhaktapur', destinationStop: 'Kathmandu', stopCount: 10, farePerKm: 2.2, operatorId: '2', status: 'ACTIVE' },
  { id: 5, routeNumber: 'KTM-005', name: 'Balaju to Baneshwor', originStop: 'Balaju', destinationStop: 'Baneshwor', stopCount: 14, farePerKm: 2.6, operatorId: '3', status: 'ACTIVE' },
  { id: 6, routeNumber: 'KTM-006', name: 'Naxal to Panauti', originStop: 'Naxal', destinationStop: 'Panauti', stopCount: 20, farePerKm: 3.2, operatorId: '3', status: 'ACTIVE' },
  { id: 7, routeNumber: 'KTM-007', name: 'Swayambhu to Lalitpur', originStop: 'Swayambhu', destinationStop: 'Lalitpur', stopCount: 11, farePerKm: 2.4, operatorId: '4', status: 'ACTIVE' },
  { id: 8, routeNumber: 'KTM-008', name: 'Patan to Chapagaun', originStop: 'Patan', destinationStop: 'Chapagaun', stopCount: 9, farePerKm: 2.1, operatorId: '4', status: 'INACTIVE' },
];

export const YUGO_STOPS: YugoStopRecord[] = [
  { id: 1, name: 'Ratna Park', lat: 27.7172, lon: 85.3226 },
  { id: 2, name: 'Koteshwor', lat: 27.7306, lon: 85.3502 },
  { id: 3, name: 'Kalanki', lat: 27.7012, lon: 85.2689 },
  { id: 4, name: 'Maitighar', lat: 27.7123, lon: 85.3125 },
  { id: 5, name: 'Sundhara', lat: 27.7199, lon: 85.3106 },
  { id: 6, name: 'Bharatpur', lat: 27.6689, lon: 85.4275 },
  { id: 7, name: 'Bhaktapur', lat: 27.6719, lon: 85.4325 },
  { id: 8, name: 'Balaju', lat: 27.7443, lon: 85.2847 },
  { id: 9, name: 'Baneshwor', lat: 27.7261, lon: 85.3398 },
  { id: 10, name: 'Naxal', lat: 27.7303, lon: 85.3017 },
  { id: 11, name: 'Panauti', lat: 27.6821, lon: 85.4521 },
  { id: 12, name: 'Swayambhu', lat: 27.7185, lon: 85.2873 },
  { id: 13, name: 'Lalitpur', lat: 27.6597, lon: 85.3273 },
  { id: 14, name: 'Patan', lat: 27.6552, lon: 85.3155 },
  { id: 15, name: 'Chapagaun', lat: 27.6341, lon: 85.3698 },
];

export const YUGO_USERS: YugoUserRecord[] = [
  { id: 'user-1', name: 'Rajesh Kumar', phone: '+977-9841234567', email: 'rajesh.kumar@example.com', role: 'PASSENGER', userType: 'REGULAR', walletBalance: 2500, createdAt: '2024-01-01T10:00:00Z' },
  { id: 'user-2', name: 'Priya Sharma', phone: '+977-9842345678', email: 'priya.sharma@example.com', role: 'PASSENGER', userType: 'STUDENT', walletBalance: 1200, createdAt: '2024-01-02T10:00:00Z' },
  { id: 'user-3', name: 'Ganesh Thapa', phone: '+977-9843456789', email: 'ganesh.thapa@example.com', role: 'PASSENGER', userType: 'REGULAR', walletBalance: 3400, createdAt: '2024-01-03T10:00:00Z' },
  { id: 'user-4', name: 'Sunita Dhital', phone: '+977-9844567890', email: 'sunita.dhital@example.com', role: 'PASSENGER', userType: 'ELDERLY', walletBalance: 800, createdAt: '2024-01-04T10:00:00Z' },
  { id: 'user-5', name: 'Anish Pandey', phone: '+977-9845678901', email: 'anish.pandey@yugo.online', role: 'CONDUCTOR', userType: 'REGULAR', walletBalance: 0, createdAt: '2024-01-05T10:00:00Z' },
];

export const YUGO_TRANSACTIONS: YugoTransactionRecord[] = [
  { id: 'txn-1', userId: 'user-1', type: 'TOP_UP', amountNpr: 5000, khaltiTxnId: 'KHAL123456', createdAt: '2024-06-24T14:30:00Z' },
  { id: 'txn-2', userId: 'user-2', type: 'FARE_DEDUCTION', amountNpr: 45, routeId: 1, createdAt: '2024-06-24T15:15:00Z' },
  { id: 'txn-3', userId: 'user-3', type: 'FARE_DEDUCTION', amountNpr: 60, routeId: 2, createdAt: '2024-06-24T16:00:00Z' },
  { id: 'txn-4', userId: 'user-1', type: 'FARE_DEDUCTION', amountNpr: 55, routeId: 3, createdAt: '2024-06-24T16:45:00Z' },
  { id: 'txn-5', userId: 'user-4', type: 'FARE_DEDUCTION', amountNpr: 20, routeId: 1, createdAt: '2024-06-24T17:30:00Z' },
  { id: 'txn-6', userId: 'user-2', type: 'TOP_UP', amountNpr: 2000, khaltiTxnId: 'KHAL123457', createdAt: '2024-06-24T18:00:00Z' },
  { id: 'txn-7', userId: 'user-3', type: 'FARE_DEDUCTION', amountNpr: 50, routeId: 4, createdAt: '2024-06-24T18:45:00Z' },
  { id: 'txn-8', userId: 'user-1', type: 'REFUND', amountNpr: 30, createdAt: '2024-06-24T19:15:00Z' },
  { id: 'txn-9', userId: 'user-4', type: 'TOP_UP', amountNpr: 1000, khaltiTxnId: 'KHAL123458', createdAt: '2024-06-24T20:00:00Z' },
  { id: 'txn-10', userId: 'user-2', type: 'FARE_DEDUCTION', amountNpr: 42, routeId: 5, createdAt: '2024-06-24T20:30:00Z' },
];

export const YUGO_TRIPS: YugoTripRecord[] = [
  { id: 'trip-1', userId: 'user-1', conductorId: 'user-5', routeId: 1, boardStopId: 1, alightStopId: 5, fare: 45, boardedAt: '2024-06-24T14:20:00Z', alightedAt: '2024-06-24T14:50:00Z', status: 'COMPLETED' },
  { id: 'trip-2', userId: 'user-2', conductorId: 'user-5', routeId: 2, boardStopId: 3, alightStopId: 4, fare: 60, boardedAt: '2024-06-24T15:10:00Z', alightedAt: '2024-06-24T15:40:00Z', status: 'COMPLETED' },
  { id: 'trip-3', userId: 'user-3', conductorId: 'user-5', routeId: 3, boardStopId: 5, alightStopId: 6, fare: 55, boardedAt: '2024-06-24T15:55:00Z', alightedAt: '2024-06-24T16:30:00Z', status: 'COMPLETED' },
  { id: 'trip-4', userId: 'user-1', conductorId: 'user-5', routeId: 1, boardStopId: 2, alightStopId: 6, fare: 60, boardedAt: '2024-06-24T16:40:00Z', alightedAt: '2024-06-24T17:15:00Z', status: 'COMPLETED' },
  { id: 'trip-5', userId: 'user-4', conductorId: 'user-5', routeId: 1, boardStopId: 1, alightStopId: 3, fare: 20, boardedAt: '2024-06-24T17:20:00Z', alightedAt: '2024-06-24T17:45:00Z', status: 'COMPLETED' },
  { id: 'trip-6', userId: 'user-2', conductorId: 'user-5', routeId: 5, boardStopId: 8, alightStopId: 9, fare: 42, boardedAt: '2024-06-24T18:30:00Z', alightedAt: '2024-06-24T19:00:00Z', status: 'COMPLETED' },
  { id: 'trip-7', userId: 'user-3', conductorId: 'user-5', routeId: 4, boardStopId: 7, alightStopId: 8, fare: 50, boardedAt: '2024-06-24T19:10:00Z', alightedAt: '2024-06-24T19:40:00Z', status: 'PENDING' },
  { id: 'trip-8', userId: 'user-1', conductorId: 'user-5', routeId: 2, boardStopId: 4, alightStopId: 5, fare: 45, boardedAt: '2024-06-24T19:50:00Z', alightedAt: '2024-06-24T20:15:00Z', status: 'COMPLETED' },
  { id: 'trip-9', userId: 'user-4', conductorId: 'user-5', routeId: 3, boardStopId: 6, alightStopId: 7, fare: 35, boardedAt: '2024-06-24T20:25:00Z', alightedAt: '2024-06-24T21:00:00Z', status: 'COMPLETED' },
  { id: 'trip-10', userId: 'user-2', conductorId: 'user-5', routeId: 1, boardStopId: 1, alightStopId: 4, fare: 58, boardedAt: '2024-06-24T21:15:00Z', alightedAt: '2024-06-24T21:50:00Z', status: 'COMPLETED' },
];

export const YUGO_BUSES: YugoBusRecord[] = [
  { busId: 'BUS-001', routeId: 1, speedKmh: 25, headingDeg: 45, batteryPct: 85, updatedAt: new Date(Date.now() - 1 * 60000).toISOString() },
  { busId: 'BUS-002', routeId: 2, speedKmh: 32, headingDeg: 90, batteryPct: 72, updatedAt: new Date(Date.now() - 5 * 60000).toISOString() },
  { busId: 'BUS-003', routeId: 3, speedKmh: 28, headingDeg: 180, batteryPct: 65, updatedAt: new Date(Date.now() - 3 * 60000).toISOString() },
  { busId: 'BUS-004', routeId: 1, speedKmh: 0, headingDeg: 45, batteryPct: 45, updatedAt: new Date(Date.now() - 15 * 60000).toISOString() },
  { busId: 'BUS-005', routeId: 4, speedKmh: 18, headingDeg: 270, batteryPct: 92, updatedAt: new Date(Date.now() - 2 * 60000).toISOString() },
];

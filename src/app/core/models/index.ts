export interface User {
  id: string;
  name: string;
  phone: string;
  email: string;
  role: 'SUPER_ADMIN' | 'OPERATOR' | 'PASSENGER' | 'CONDUCTOR';
  userType: 'REGULAR' | 'STUDENT' | 'ELDERLY';
  walletBalance: number;
  createdAt: string;
  orgId?: string;
}

export interface Route {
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

export interface Stop {
  id: number;
  name: string;
  lat: number;
  lon: number;
}

export interface RouteStop {
  routeId: number;
  stop: Stop;
  stopOrder: number;
  distanceFromPrevKm: number;
}

export interface Trip {
  id: string;
  userId: string;
  conductorId: string;
  routeId: number;
  boardStopId: number;
  alightStopId: number;
  fare: number;
  boardedAt: string;
  alightedAt: string;
  status: 'COMPLETED' | 'PENDING' | 'FAILED';
}

export interface BusPosition {
  busId: string;
  routeId: number;
  lat: number;
  lon: number;
  speedKmh: number;
  headingDeg: number;
  batteryPct: number;
  updatedAt: string;
}

export interface Transaction {
  id: string;
  userId: string;
  type: 'TOP_UP' | 'FARE_DEDUCTION' | 'REFUND';
  amountNpr: number;
  routeId?: number;
  khaltiTxnId?: string;
  createdAt: string;
}

export interface Operator {
  id: string;
  orgName: string;
  contactPerson: string;
  phone: string;
  email: string;
  address: string;
  status: 'ACTIVE' | 'PENDING' | 'SUSPENDED';
  createdAt: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

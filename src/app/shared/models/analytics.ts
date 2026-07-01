export type AnalyticsMetric = 'TRIPS' | 'REVENUE' | 'TOPUPS';
export type AnalyticsGranularity = 'DAY' | 'WEEK' | 'MONTH';

export interface AnalyticsTrendPoint {
  label: string;
  count: number;
  value: number;
}

export interface AnalyticsTrendResponse {
  metric: AnalyticsMetric | string;
  granularity: AnalyticsGranularity | string;
  data: AnalyticsTrendPoint[];
  totalCount: number;
}

export interface AnalyticsTrendParams {
  metric?: AnalyticsMetric;
  granularity?: AnalyticsGranularity;
  from?: string;
  to?: string;
}

export type AnalyticsObjectResponse = Record<string, unknown>;

export interface DashboardTripSummary {
  tripId: string;
  status: string | null;
  fare: number | string | null;
  startedAt: string | null;
  completedAt: string | null;
  vehicleId: string | null;
}

export interface DashboardTransactionSummary {
  id: string;
  type: string | null;
  amount: number | string | null;
  status: string | null;
  createdAt: string | null;
}

export interface DashboardVehicleStat {
  vehicleId: string;
  plateNumber: string | null;
  tripsToday: number;
  tripsTotal: number;
  revenueTotal: number | string | null;
  activeNow: boolean;
}

export interface AdminDashboardResponse {
  role: 'ADMIN';
  totalUsers: number;
  totalPassengers: number;
  totalOperators: number;
  totalOrgs: number;
  activeTripsNow: number;
  tripsToday: number;
  tripsTotal: number;
  fareCollectedToday: number | string | null;
  platformRevenueToday: number | string | null;
  platformRevenueTotal: number | string | null;
  totalVehicles: number;
  activeBusesOnline: number;
  totalRoutes: number;
  totalStops: number;
  totalWalletBalance: number | string | null;
  totalTopupsToday: number | string | null;
  recentTrips: DashboardTripSummary[];
}

export interface OperatorDashboardResponse {
  role: 'OPERATOR';
  activeVehicleTripId: string | null;
  shiftStatus: string | null;
  assignedVehicleId: string | null;
  routeName: string | null;
  passengersToday: number;
  activePassengersNow: number;
  fareCollectedToday: number | string | null;
  totalTripsHandled: number;
  recentPassengers: DashboardTripSummary[];
}

export interface OrgDashboardResponse {
  role: 'ORG';
  totalVehicles: number;
  activeVehiclesNow: number;
  tripsToday: number;
  tripsTotal: number;
  activePassengersNow: number;
  revenueToday: number | string | null;
  revenueTotal: number | string | null;
  commissionDeductedTotal: number | string | null;
  vehicleStats: DashboardVehicleStat[];
  recentTrips: DashboardTripSummary[];
}

export interface PassengerDashboardResponse {
  role: 'PASSENGER';
  walletBalance: number | string | null;
  currency: string | null;
  totalTrips: number;
  completedTrips: number;
  totalSpent: number | string | null;
  hasActiveTrip: boolean;
  activeTrip: DashboardTripSummary | null;
  recentTrips: DashboardTripSummary[];
  recentTransactions: DashboardTransactionSummary[];
}

export type AnalyticsDashboardResponse =
  | AdminDashboardResponse
  | OperatorDashboardResponse
  | OrgDashboardResponse
  | PassengerDashboardResponse;

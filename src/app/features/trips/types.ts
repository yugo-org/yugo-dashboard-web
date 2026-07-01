export type TripStatus = 'STARTED' | 'COMPLETED' | 'CANCELLED' | 'ABANDONED' | 'EXPIRED' | 'FAILED' | string;

export interface PassengerTrip {
  tripId: string;
  deviceId: string;
  vehicleId?: string | null;
  status: TripStatus;
  baseFare: number;
  discountedFare: number;
  startedAt: string;
  completedAt?: string | null;
}

export interface TripStopDetail {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
}

export interface TripDetail extends PassengerTrip {
  userId: string;
  routeId?: string | null;
  routeCode?: string | null;
  routeName?: string | null;
  fareMode?: string | null;
  vehicleId?: string | null;
  currency?: string | null;
  startStop?: TripStopDetail | null;
  endStop?: TripStopDetail | null;
}

export interface TripPageParams {
  page?: number;
  size?: number;
  sort?: string;
  userId?: string;
  vehicleId?: string;
  status?: TripStatus;
}

export type VehicleTripStatus = 'SCHEDULED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED' | 'SKIPPED' | string;

export interface VehicleTrip {
  tripId: string;
  vehicleId: string;
  driverId?: string | null;
  conductorId?: string | null;
  routeId?: string | null;
  assignmentId?: string | null;
  status: VehicleTripStatus;
  actualStart?: string | null;
  actualEnd?: string | null;
  currentStopId?: string | null;
  nextStopId?: string | null;
  notes?: string | null;
  createdAt?: string | null;
  lastUpdated?: string | null;
}

export interface VehicleTripFilterParams {
  page?: number;
  size?: number;
  sort?: string;
  vehicleId?: string;
  operatorId?: string;
  status?: VehicleTripStatus;
}

export const TRIP_STATUSES: TripStatus[] = ['STARTED', 'COMPLETED', 'CANCELLED', 'ABANDONED', 'EXPIRED', 'FAILED'];
export const VEHICLE_TRIP_STATUSES: VehicleTripStatus[] = ['SCHEDULED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED', 'SKIPPED'];

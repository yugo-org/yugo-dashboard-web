export interface PassengerTrip {
  tripId: string;
  deviceId: string;
  status: string;
  baseFare: number;
  discountedFare: number;
  startedAt: string;
  completedAt?: string | null;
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

export interface TripPageParams {
  page?: number;
  size?: number;
  sort?: string;
}

export interface VehicleTripFilterParams extends TripPageParams {
  vehicleId?: string;
  operatorId?: string;
  status?: VehicleTripStatus;
}

export const VEHICLE_TRIP_STATUSES: VehicleTripStatus[] = ['SCHEDULED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED', 'SKIPPED'];

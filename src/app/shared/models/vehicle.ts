import { PageResponse } from './route-stop';

export type VehicleStatus = 'AVAILABLE' | 'IN_MAINTENANCE' | 'OUT_OF_SERVICE' | 'DECOMMISSIONED' | string;
export type VehicleType = 'BUS' | 'HIACE' | 'MICROBUS' | 'TEMPO' | 'SAFA_TEMPO' | 'ELECTRIC_BUS' | string;
export type VehicleFuelType = 'DIESEL' | 'PETROL' | 'CNG' | 'ELECTRIC' | 'HYBRID' | string;

export interface Vehicle {
  vehicleId: string;
  registrationNumber: string;
  vehicleType: VehicleType;
  make?: string | null;
  model?: string | null;
  year?: number | null;
  capacity: number;
  fuelType?: VehicleFuelType | null;
  status: VehicleStatus;
  lastMaintenanceDate?: string | null;
  nextMaintenanceDate?: string | null;
  currentAssignmentId?: string | null;
  createdAt?: string | null;
  updatedAt?: string | null;
  orgId?: string | null;
  ownerUserId?: string | null;
}

export interface VehicleFilterParams {
  status?: VehicleStatus;
  vehicleType?: VehicleType;
  orgId?: string;
  page?: number;
  size?: number;
  sort?: string;
}

export interface CreateVehiclePayload {
  registrationNumber: string;
  vehicleType: VehicleType;
  make: string;
  model: string;
  year: number;
  capacity: number;
  fuelType: VehicleFuelType;
  orgId?: string;
}

export type VehiclePageResponse = PageResponse<Vehicle>;

export const VEHICLE_STATUSES: VehicleStatus[] = ['AVAILABLE', 'IN_MAINTENANCE', 'OUT_OF_SERVICE', 'DECOMMISSIONED'];
export const VEHICLE_TYPES: VehicleType[] = ['BUS', 'HIACE', 'MICROBUS', 'TEMPO', 'SAFA_TEMPO', 'ELECTRIC_BUS'];
export const VEHICLE_FUEL_TYPES: VehicleFuelType[] = ['DIESEL', 'PETROL', 'CNG', 'ELECTRIC', 'HYBRID'];

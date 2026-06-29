export type FareMode = 'DISTANCE' | 'FLAT';
export type StopClass = 'MAJOR' | 'MINOR';
export type UserType = 'REGULAR' | 'STUDENT' | 'ELDERLY' | 'DISABLED';

export interface Route {
  routeId: string;
  code: string;
  name: string;
  stopCount: number;
  active: boolean;
  // Optional fields — only present in individual route detail/update endpoints
  id?: string;
  baseFare?: number;
  fareMode?: FareMode;
  farePerKm?: number | null;
  flatFare?: number | null;
  path?: string | null;
  isActive?: boolean;
}

export interface RouteDetail {
  routeId: string;
  id?: string;
  code: string;
  name: string;
  baseFare: number;
  fareMode: FareMode;
  flatFare?: number | null;
  farePerKm?: number | null;
  path?: string | null;
  isActive?: boolean;
}

export interface PageResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
  first: boolean;
  last: boolean;
}

export interface RouteFilterParams {
  name?: string;
  code?: string;
  routeId?: string;
  page?: number;
  size?: number;
}

export interface Stop {
  stopId: string;
  id?: string; // some endpoints may return 'id'
  code: string;
  name: string;
  landmark?: string | null;
  latitude: number;
  longitude: number;
  detectionRadius?: number | null;
  stopClass?: StopClass | null;
}

export interface StopFilterParams {
  name?: string;
  code?: string;
  stopClass?: string;
  page?: number;
  size?: number;
}

export interface RouteStop {
  routeId: string;
  stopId: string;
  stopName: string;
  sequence: number;
  distanceFromStart: number;
  lat?: number | null;
  lon?: number | null;
}

export interface RouteWithStops {
  route: Route;
  stops: RouteStop[];
}

export interface CreateRoutePayload {
  code: string;
  name: string;
  baseFare: number;
  fareMode?: FareMode;
  farePerKm?: number | null;
  flatFare?: number | null;
}

export interface UpdateRoutePayload {
  name?: string;
  baseFare?: number;
  fareMode?: FareMode;
  farePerKm?: number | null;
  flatFare?: number | null;
  isActive?: boolean;
}

export interface CreateStopPayload {
  code: string;
  name: string;
  landmark?: string | null;
  latitude: number;
  longitude: number;
  detectionRadius?: number;
  stopClass?: StopClass;
}

export interface AddRouteStopPayload {
  stopId: string;
  sequence: number;
  distanceFromStart: number;
}

export interface UpdateRouteStopPayload {
  sequence: number;
  distanceFromStart: number;
}

export interface FareResult {
  baseFare: number;
  discountAmount: number;
  finalFare: number;
  currency: string | null;
}

export const FARE_MODES: FareMode[] = ['DISTANCE', 'FLAT'];
export const STOP_CLASSES: StopClass[] = ['MAJOR', 'MINOR'];
export const USER_TYPES: UserType[] = ['REGULAR', 'STUDENT', 'ELDERLY', 'DISABLED'];

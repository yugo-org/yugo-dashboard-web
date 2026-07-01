export type JourneyPreference = 'FASTEST' | 'CHEAPEST' | 'FEWEST_TRANSFERS' | 'BALANCED';
export type JourneyEtaSource = 'LIVE' | 'BASELINE' | 'SCHEDULED' | 'DEFAULT';
export type JourneyLegType = 'RIDE' | 'TRANSFER' | 'WALK';

export interface JourneyPlanRequest {
  originStopId: string;
  destinationStopId: string;
  preference?: JourneyPreference;
}

export interface JourneyLeg {
  type?: JourneyLegType;
  legType?: JourneyLegType;
  routeId?: string | null;
  routeCode?: string | null;
  routeName?: string | null;
  boardStop?: string | null;
  boardStopId?: string | null;
  boardStopName?: string | null;
  alightStop?: string | null;
  alightStopId?: string | null;
  alightStopName?: string | null;
  fromStop?: string | null;
  fromStopId?: string | null;
  fromStopName?: string | null;
  toStop?: string | null;
  toStopId?: string | null;
  toStopName?: string | null;
  departureTime?: string | null;
  arrivalTime?: string | null;
  durationMinutes?: number | null;
  etaMinutes?: number | null;
  etaSeconds?: number | null;
  waitSeconds?: number | null;
  walkSeconds?: number | null;
  walkMeters?: number | null;
  fare?: number | null;
  fareNpr?: number | null;
  etaTier?: JourneyEtaSource | null;
  etaSource?: JourneyEtaSource | null;
  distanceMeters?: number | null;
  start?: JourneyLegPoint | null;
  end?: JourneyLegPoint | null;
  path?: [number, number][] | null;
  instructions?: string | null;
}

export interface JourneyLegPoint {
  id?: string | null;
  name?: string | null;
  lat: number;
  lon: number;
}

export interface Journey {
  rank?: number | null;
  confidence?: string | null;
  score?: number | null;
  totalDurationMinutes?: number | null;
  totalTravelTimeMinutes?: number | null;
  totalEtaMinutes?: number | null;
  totalTimeSeconds?: number | null;
  totalFare?: number | null;
  totalFareNpr?: number | null;
  fare?: number | null;
  transfers?: number | null;
  transferCount?: number | null;
  numTransfers?: number | null;
  totalWalkMeters?: number | null;
  legs: JourneyLeg[];
}

export interface JourneyPlanResponse {
  appliedPreference?: JourneyPreference | null;
  error?: string | null;
  journeys: Journey[];
}

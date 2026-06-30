export type JourneyPreference = 'FASTEST' | 'CHEAPEST' | 'FEWEST_TRANSFERS' | 'BALANCED';
export type JourneyEtaSource = 'LIVE' | 'BASELINE' | 'SCHEDULED';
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
  alightStop?: string | null;
  alightStopId?: string | null;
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
  fare?: number | null;
  etaSource?: JourneyEtaSource | null;
  distanceMeters?: number | null;
  instructions?: string | null;
}

export interface Journey {
  rank?: number | null;
  totalDurationMinutes?: number | null;
  totalTravelTimeMinutes?: number | null;
  totalEtaMinutes?: number | null;
  totalFare?: number | null;
  fare?: number | null;
  transfers?: number | null;
  transferCount?: number | null;
  legs: JourneyLeg[];
}

export interface JourneyPlanResponse {
  journeys: Journey[];
}

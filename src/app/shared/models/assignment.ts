export type AssignmentStatus = 'SCHEDULED' | 'ACTIVE' | 'COMPLETED' | 'CANCELLED';

export interface OperatorAssignment {
  assignmentId: string;
  driverId: string;
  conductorId?: string | null;
  vehicleId: string;
  routeId: string;
  startTime: string;
  endTime?: string | null;
  status: AssignmentStatus;
}

export interface CreateAssignmentPayload {
  driverId: string;
  conductorId?: string | null;
  vehicleId: string;
  routeId: string;
  startTime: string;      // ISO instant
  endTime?: string | null;
  notes?: string;
}

export interface AssignmentPage {
  content: OperatorAssignment[];
  total?: number;
  totalElements?: number;
}

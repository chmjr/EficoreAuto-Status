import type { Priority, StatusEvent, Vehicle, VehicleStatus } from "@prisma/client";

export type VehicleWithEvents = Vehicle & {
  events: StatusEvent[];
};

export type WorkshopSnapshot = {
  vehicles: VehicleWithEvents[];
  counts: Record<VehicleStatus, number>;
  totalOpen: number;
  updatedAt: string;
};

export type VehiclePayload = {
  plate: string;
  customer?: string;
  issue: string;
  status?: VehicleStatus;
  priority?: Priority;
  technician?: string;
  notes?: string;
};

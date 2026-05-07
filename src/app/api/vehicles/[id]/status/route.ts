import { NextResponse } from "next/server";
import type { VehicleStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { nextStatus, statusFlow } from "@/lib/status";

export const dynamic = "force-dynamic";

type StatusPayload = {
  status?: VehicleStatus;
  note?: string;
  actor?: string;
};

export async function PATCH(
  request: Request,
  { params }: { params: { id: string } }
) {
  const payload = (await request.json()) as StatusPayload;
  const current = await prisma.vehicle.findUniqueOrThrow({
    where: { id: params.id }
  });
  const toStatus = payload.status ?? nextStatus(current.status);

  if (!statusFlow.includes(toStatus)) {
    return NextResponse.json({ message: "Status invalido." }, { status: 400 });
  }

  const vehicle = await prisma.vehicle.update({
    where: { id: params.id },
    data: {
      status: toStatus,
      lastCheckedAt: new Date(),
      deliveredAt: toStatus === "ENTREGUE" ? new Date() : null,
      events: {
        create: {
          fromStatus: current.status,
          toStatus,
          note: payload.note?.trim() || null,
          actor: payload.actor?.trim() || "Atendente"
        }
      }
    },
    include: {
      events: { orderBy: { createdAt: "desc" }, take: 6 }
    }
  });

  return NextResponse.json(vehicle);
}

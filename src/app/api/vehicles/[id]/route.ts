import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import type { VehiclePayload } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function PATCH(
  request: Request,
  { params }: { params: { id: string } }
) {
  const payload = (await request.json()) as Partial<VehiclePayload>;

  const vehicle = await prisma.vehicle.update({
    where: { id: params.id },
    data: {
      plate: payload.plate?.trim().toUpperCase(),
      customer: payload.customer?.trim() || undefined,
      issue: payload.issue?.trim(),
      priority: payload.priority,
      technician: payload.technician?.trim() || undefined,
      notes: payload.notes?.trim() || undefined
    },
    include: {
      events: { orderBy: { createdAt: "desc" }, take: 6 }
    }
  });

  return NextResponse.json(vehicle);
}

export async function DELETE(
  _request: Request,
  { params }: { params: { id: string } }
) {
  await prisma.vehicle.delete({ where: { id: params.id } });
  return NextResponse.json({ ok: true });
}

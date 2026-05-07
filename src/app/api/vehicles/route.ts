import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { statusFlow } from "@/lib/status";
import type { VehiclePayload } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET() {
  const vehicles = await prisma.vehicle.findMany({
    orderBy: [
      { status: "asc" },
      { priority: "desc" },
      { updatedAt: "desc" }
    ],
    include: {
      events: {
        orderBy: { createdAt: "desc" },
        take: 6
      }
    }
  });

  const counts = Object.fromEntries(statusFlow.map((status) => [status, 0]));

  for (const vehicle of vehicles) {
    counts[vehicle.status] += 1;
  }

  return NextResponse.json({
    vehicles,
    counts,
    totalOpen: vehicles.filter((vehicle) => vehicle.status !== "ENTREGUE").length,
    updatedAt: new Date().toISOString()
  });
}

export async function POST(request: Request) {
  const payload = (await request.json()) as VehiclePayload;
  const plate = payload.plate?.trim().toUpperCase();
  const issue = payload.issue?.trim();

  if (!plate || !issue) {
    return NextResponse.json(
      { message: "Informe carro/placa e defeito do veiculo." },
      { status: 400 }
    );
  }

  const vehicle = await prisma.vehicle.create({
    data: {
      plate,
      customer: payload.customer?.trim() || null,
      issue,
      status: payload.status ?? "AGUARDANDO_DIAGNOSTICO",
      priority: payload.priority ?? "NORMAL",
      technician: payload.technician?.trim() || null,
      notes: payload.notes?.trim() || null,
      events: {
        create: {
          toStatus: payload.status ?? "AGUARDANDO_DIAGNOSTICO",
          note: "Entrada do veiculo na oficina",
          actor: "Atendente"
        }
      }
    },
    include: { events: true }
  });

  return NextResponse.json(vehicle, { status: 201 });
}

CREATE TYPE "VehicleStatus" AS ENUM (
  'AGUARDANDO_DIAGNOSTICO',
  'AGUARDANDO_ORCAMENTO',
  'AGUARDANDO_LIBERACAO',
  'LIBERADO_TECNICO',
  'AGUARDANDO_PECA',
  'TESTE',
  'AVISADO',
  'AGUARDANDO_CLIENTE_RETIRAR',
  'ENTREGUE'
);

CREATE TYPE "Priority" AS ENUM (
  'BAIXA',
  'NORMAL',
  'ALTA'
);

CREATE TABLE "Vehicle" (
  "id" TEXT NOT NULL,
  "plate" TEXT NOT NULL,
  "customer" TEXT,
  "issue" TEXT NOT NULL,
  "status" "VehicleStatus" NOT NULL DEFAULT 'AGUARDANDO_DIAGNOSTICO',
  "priority" "Priority" NOT NULL DEFAULT 'NORMAL',
  "technician" TEXT,
  "notes" TEXT,
  "lastCheckedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "deliveredAt" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,

  CONSTRAINT "Vehicle_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "StatusEvent" (
  "id" TEXT NOT NULL,
  "vehicleId" TEXT NOT NULL,
  "fromStatus" "VehicleStatus",
  "toStatus" "VehicleStatus" NOT NULL,
  "note" TEXT,
  "actor" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT "StatusEvent_pkey" PRIMARY KEY ("id")
);

ALTER TABLE "StatusEvent"
ADD CONSTRAINT "StatusEvent_vehicleId_fkey"
FOREIGN KEY ("vehicleId") REFERENCES "Vehicle"("id")
ON DELETE CASCADE ON UPDATE CASCADE;

CREATE INDEX "Vehicle_status_idx" ON "Vehicle"("status");
CREATE INDEX "Vehicle_updatedAt_idx" ON "Vehicle"("updatedAt");
CREATE INDEX "StatusEvent_vehicleId_createdAt_idx" ON "StatusEvent"("vehicleId", "createdAt");

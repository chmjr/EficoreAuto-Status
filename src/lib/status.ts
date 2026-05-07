import type { VehicleStatus } from "@prisma/client";

export const statusFlow: VehicleStatus[] = [
  "AGUARDANDO_DIAGNOSTICO",
  "AGUARDANDO_ORCAMENTO",
  "AGUARDANDO_LIBERACAO",
  "LIBERADO_TECNICO",
  "AGUARDANDO_PECA",
  "TESTE",
  "AVISADO",
  "AGUARDANDO_CLIENTE_RETIRAR",
  "ENTREGUE"
];

export const statusLabels: Record<VehicleStatus, string> = {
  AGUARDANDO_DIAGNOSTICO: "Aguardando diagnostico",
  AGUARDANDO_ORCAMENTO: "Aguardando orcamento",
  AGUARDANDO_LIBERACAO: "Aguardando liberacao",
  LIBERADO_TECNICO: "Liberado tecnico",
  AGUARDANDO_PECA: "Aguardando peca",
  TESTE: "Teste",
  AVISADO: "Avisado",
  AGUARDANDO_CLIENTE_RETIRAR: "Aguardando cliente retirar",
  ENTREGUE: "Entregue"
};

export const statusShortLabels: Record<VehicleStatus, string> = {
  AGUARDANDO_DIAGNOSTICO: "Diagnostico",
  AGUARDANDO_ORCAMENTO: "Orcamento",
  AGUARDANDO_LIBERACAO: "Liberacao",
  LIBERADO_TECNICO: "Tecnico",
  AGUARDANDO_PECA: "Peca",
  TESTE: "Teste",
  AVISADO: "Avisado",
  AGUARDANDO_CLIENTE_RETIRAR: "Retirada",
  ENTREGUE: "Entregue"
};

export function nextStatus(current: VehicleStatus) {
  const index = statusFlow.indexOf(current);
  return statusFlow[Math.min(index + 1, statusFlow.length - 1)];
}

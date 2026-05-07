"use client";

import { useEffect, useMemo, useState } from "react";
import { formatDistanceToNowStrict } from "date-fns";
import { ptBR } from "date-fns/locale";
import {
  Activity,
  Check,
  Clock3,
  History,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  Wrench
} from "lucide-react";
import type { Priority, VehicleStatus } from "@prisma/client";
import { statusFlow, statusLabels, statusShortLabels } from "@/lib/status";
import type { VehiclePayload, VehicleWithEvents, WorkshopSnapshot } from "@/lib/types";

const emptyForm: VehiclePayload = {
  plate: "",
  customer: "",
  issue: "",
  status: "AGUARDANDO_DIAGNOSTICO",
  priority: "NORMAL",
  technician: "",
  notes: ""
};

const priorities: Priority[] = ["BAIXA", "NORMAL", "ALTA"];

function timeAgo(value: string | Date) {
  return formatDistanceToNowStrict(new Date(value), {
    addSuffix: true,
    locale: ptBR
  });
}

export default function Home() {
  const [snapshot, setSnapshot] = useState<WorkshopSnapshot | null>(null);
  const [form, setForm] = useState<VehiclePayload>(emptyForm);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<VehicleStatus | "TODOS">("TODOS");
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");

  async function loadVehicles() {
    const response = await fetch("/api/vehicles", { cache: "no-store" });
    if (!response.ok) {
      throw new Error("Nao foi possivel carregar os veiculos.");
    }
    setSnapshot(await response.json());
  }

  useEffect(() => {
    loadVehicles()
      .catch((err) => setError(err.message))
      .finally(() => setIsLoading(false));

    const interval = window.setInterval(() => {
      loadVehicles().catch((err) => setError(err.message));
    }, 15000);

    return () => window.clearInterval(interval);
  }, []);

  const vehicles = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return (snapshot?.vehicles ?? []).filter((vehicle) => {
      const matchesStatus = statusFilter === "TODOS" || vehicle.status === statusFilter;
      const matchesQuery =
        !normalized ||
        [vehicle.plate, vehicle.customer, vehicle.issue, vehicle.technician]
          .filter(Boolean)
          .some((field) => field!.toLowerCase().includes(normalized));
      return matchesStatus && matchesQuery;
    });
  }, [query, snapshot?.vehicles, statusFilter]);

  async function createVehicle(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSaving(true);
    setError("");

    try {
      const response = await fetch("/api/vehicles", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form)
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message ?? "Nao foi possivel cadastrar o veiculo.");
      }
      setForm(emptyForm);
      await loadVehicles();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro inesperado.");
    } finally {
      setIsSaving(false);
    }
  }

  async function changeStatus(vehicle: VehicleWithEvents, status: VehicleStatus) {
    setError("");
    const response = await fetch(`/api/vehicles/${vehicle.id}/status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status, actor: "Atendente" })
    });

    if (!response.ok) {
      setError("Nao foi possivel alterar o status.");
      return;
    }

    await loadVehicles();
  }

  async function deleteVehicle(vehicle: VehicleWithEvents) {
    const confirmed = window.confirm(`Remover ${vehicle.plate} do acompanhamento?`);
    if (!confirmed) return;

    const response = await fetch(`/api/vehicles/${vehicle.id}`, { method: "DELETE" });
    if (!response.ok) {
      setError("Nao foi possivel remover o veiculo.");
      return;
    }
    await loadVehicles();
  }

  return (
    <main className="app-shell">
      <section className="topbar">
        <div>
          <p className="eyebrow">Oficina Status</p>
          <h1>Acompanhamento da oficina</h1>
        </div>
        <button className="ghost-button" onClick={() => loadVehicles()} title="Atualizar agora">
          <RefreshCw size={18} />
          Atualizar
        </button>
      </section>

      <section className="summary-strip" aria-label="Resumo da oficina">
        <div>
          <span>Em aberto</span>
          <strong>{snapshot?.totalOpen ?? 0}</strong>
        </div>
        <div>
          <span>Total na tela</span>
          <strong>{snapshot?.vehicles.length ?? 0}</strong>
        </div>
        <div>
          <span>Ultima atualizacao</span>
          <strong>{snapshot ? timeAgo(snapshot.updatedAt) : "carregando"}</strong>
        </div>
      </section>

      <section className="workspace">
        <aside className="entry-panel">
          <div className="panel-title">
            <Wrench size={20} />
            <h2>Novo veiculo</h2>
          </div>

          <form onSubmit={createVehicle} className="entry-form">
            <label>
              Carro / placa
              <input
                value={form.plate}
                onChange={(event) => setForm({ ...form, plate: event.target.value })}
                placeholder="HILUX ou ABC1D23"
                required
              />
            </label>
            <label>
              Cliente
              <input
                value={form.customer}
                onChange={(event) => setForm({ ...form, customer: event.target.value })}
                placeholder="Nome ou apelido"
              />
            </label>
            <label>
              Defeito do veiculo
              <textarea
                value={form.issue}
                onChange={(event) => setForm({ ...form, issue: event.target.value })}
                placeholder="Carro falhando, revisao, cambio..."
                required
              />
            </label>
            <label>
              Status inicial
              <select
                value={form.status}
                onChange={(event) =>
                  setForm({ ...form, status: event.target.value as VehicleStatus })
                }
              >
                {statusFlow.map((status) => (
                  <option key={status} value={status}>
                    {statusLabels[status]}
                  </option>
                ))}
              </select>
            </label>
            <div className="form-grid">
              <label>
                Prioridade
                <select
                  value={form.priority}
                  onChange={(event) =>
                    setForm({ ...form, priority: event.target.value as Priority })
                  }
                >
                  {priorities.map((priority) => (
                    <option key={priority} value={priority}>
                      {priority}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Tecnico
                <input
                  value={form.technician}
                  onChange={(event) => setForm({ ...form, technician: event.target.value })}
                  placeholder="Opcional"
                />
              </label>
            </div>
            <label>
              Observacao
              <textarea
                value={form.notes}
                onChange={(event) => setForm({ ...form, notes: event.target.value })}
                placeholder="Peca, prazo, contato..."
              />
            </label>
            <button className="primary-button" disabled={isSaving}>
              <Plus size={18} />
              {isSaving ? "Salvando" : "Adicionar"}
            </button>
          </form>
        </aside>

        <section className="board">
          <div className="board-toolbar">
            <div className="search-box">
              <Search size={18} />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Buscar carro, cliente, defeito ou tecnico"
              />
            </div>
            <select
              value={statusFilter}
              onChange={(event) =>
                setStatusFilter(event.target.value as VehicleStatus | "TODOS")
              }
            >
              <option value="TODOS">Todos os status</option>
              {statusFlow.map((status) => (
                <option key={status} value={status}>
                  {statusLabels[status]}
                </option>
              ))}
            </select>
          </div>

          <div className="status-counts">
            {statusFlow.map((status) => (
              <button
                key={status}
                className={statusFilter === status ? "status-count active" : "status-count"}
                onClick={() => setStatusFilter(status)}
              >
                <span>{statusShortLabels[status]}</span>
                <strong>{snapshot?.counts[status] ?? 0}</strong>
              </button>
            ))}
          </div>

          {error && <p className="error-message">{error}</p>}
          {isLoading ? (
            <div className="empty-state">Carregando oficina...</div>
          ) : vehicles.length === 0 ? (
            <div className="empty-state">Nenhum veiculo encontrado.</div>
          ) : (
            <div className="vehicle-table-wrap">
              <table className="vehicle-table">
                <thead>
                  <tr>
                    <th>Carro / placa</th>
                    <th>Defeito</th>
                    {statusFlow.map((status) => (
                      <th key={status}>{statusShortLabels[status]}</th>
                    ))}
                    <th>Historico</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {vehicles.map((vehicle) => (
                    <tr key={vehicle.id}>
                      <td className="vehicle-cell">
                        <strong>{vehicle.plate}</strong>
                        <span>{vehicle.customer || "Sem cliente"}</span>
                        <small>{vehicle.priority}</small>
                      </td>
                      <td className="issue-cell">
                        <strong>{vehicle.issue}</strong>
                        <span>{vehicle.technician || "Sem tecnico definido"}</span>
                        {vehicle.notes && <small>{vehicle.notes}</small>}
                      </td>
                      {statusFlow.map((status) => (
                        <td key={status} className="status-cell">
                          <button
                            className={vehicle.status === status ? "check active" : "check"}
                            onClick={() => changeStatus(vehicle, status)}
                            title={`Mover para ${statusLabels[status]}`}
                          >
                            {vehicle.status === status && <Check size={16} />}
                          </button>
                        </td>
                      ))}
                      <td className="history-cell">
                        <div>
                          <Clock3 size={15} />
                          {timeAgo(vehicle.lastCheckedAt)}
                        </div>
                        <details>
                          <summary>
                            <History size={15} />
                            Ver
                          </summary>
                          <ol>
                            {vehicle.events.map((event) => (
                              <li key={event.id}>
                                <strong>{statusShortLabels[event.toStatus]}</strong>
                                <span>{timeAgo(event.createdAt)}</span>
                              </li>
                            ))}
                          </ol>
                        </details>
                      </td>
                      <td>
                        <button
                          className="icon-button danger"
                          onClick={() => deleteVehicle(vehicle)}
                          title="Remover"
                        >
                          <Trash2 size={17} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </section>

      <section className="cadence">
        <Activity size={18} />
        <span>
          A tela atualiza automaticamente a cada 15 segundos. O atendente tambem pode registrar uma
          mudanca assim que o status do carro mudar.
        </span>
      </section>
    </main>
  );
}

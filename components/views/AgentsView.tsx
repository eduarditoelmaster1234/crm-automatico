'use client';

import React, { useState, useMemo } from 'react';
import {
  UserPlus,
  Shield,
  SlidersHorizontal,
  ArrowUpRight,
  X,
  Check,
  Sparkles,
  AlertTriangle,
  CheckCircle2,
  XCircle,
} from 'lucide-react';
import {
  ActivityCategory,
  ActivityEvent,
  AgentItem,
  NavSection,
  NetworkFilter,
  RoleView,
  WhatsAppLine,
} from '@/lib/types';
import { formatMoney } from '@/lib/seed-data';

interface AgentsViewProps {
  agents: AgentItem[];
  activities: ActivityEvent[];
  lines: WhatsAppLine[];
  networkFilter: NetworkFilter;
  currency: 'ARS' | 'USD';
  usdRate: number;
  onAddAgent: (agent: Omit<AgentItem, 'id'>) => void;
  onUpdateAgentLines: (agentId: string, visibleLines: 'Todas' | string[]) => void;
  onToggleAgentStatus: (agentId: string) => void;
  onOpenActivityTarget: (section?: NavSection, targetId?: string) => void;
}

type ActivityFilter = 'all' | ActivityCategory;

export default function AgentsView({
  agents,
  activities,
  lines,
  networkFilter,
  currency,
  usdRate,
  onAddAgent,
  onUpdateAgentLines,
  onToggleAgentStatus,
  onOpenActivityTarget,
}: AgentsViewProps) {
  const [activityFilter, setActivityFilter] = useState<ActivityFilter>('all');
  const [addOpen, setAddOpen] = useState(false);
  const [permTarget, setPermTarget] = useState<AgentItem | null>(null);
  const [selectedLines, setSelectedLines] = useState<string[]>([]);
  const [allLinesMode, setAllLinesMode] = useState(true);

  // Add agent form
  const [newName, setNewName] = useState('');
  const [newHandle, setNewHandle] = useState('@');
  const [newEmail, setNewEmail] = useState('');
  const [newNetwork, setNewNetwork] = useState<'Red Principal' | 'Red Norte'>(
    'Red Principal'
  );
  const [newRole, setNewRole] = useState<RoleView>('Cajero');

  const scopedAgents = useMemo(() => {
    if (networkFilter === 'all') return agents;
    return agents.filter((a) => a.network === networkFilter);
  }, [agents, networkFilter]);

  const filteredActivities = useMemo(() => {
    if (activityFilter === 'all') return activities;
    return activities.filter((a) => a.category === activityFilter);
  }, [activities, activityFilter]);

  const groupedActivities = useMemo(() => {
    const groups: { date: string; items: ActivityEvent[] }[] = [];
    for (const act of filteredActivities) {
      const g = groups.find((x) => x.date === act.dateGroup);
      if (g) g.items.push(act);
      else groups.push({ date: act.dateGroup, items: [act] });
    }
    return groups;
  }, [filteredActivities]);

  const roleBadgeStyle = (role: RoleView) => {
    if (role === 'Dueño') return 'border-gold/35 bg-gold/15 text-gold';
    if (role === 'Superagente')
      return 'border-amethyst/35 bg-amethyst/15 text-amethyst';
    return 'border-white/[0.1] bg-surface-2 text-text-1';
  };

  const handleCreateAgent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newEmail.trim()) return;
    onAddAgent({
      name: newName.trim(),
      handle: newHandle.startsWith('@') ? newHandle.trim() : `@${newHandle.trim()}`,
      email: newEmail.trim(),
      network: newNetwork,
      role: newRole,
      visibleLines: newRole === 'Cajero' ? ['Sala 01 · +5493562619497'] : 'Todas',
      active: true,
      closedSalesToday: 0,
      loadedToday: 0,
    });
    setNewName('');
    setNewHandle('@');
    setNewEmail('');
    setAddOpen(false);
  };

  const openPermissions = (ag: AgentItem) => {
    setPermTarget(ag);
    if (ag.visibleLines === 'Todas') {
      setAllLinesMode(true);
      setSelectedLines([]);
    } else {
      setAllLinesMode(false);
      setSelectedLines(ag.visibleLines);
    }
  };

  const activityIcon = (cat: ActivityCategory) => {
    if (cat === 'meta_capi')
      return <Sparkles className="w-3.5 h-3.5 text-amethyst shrink-0" />;
    if (cat === 'charge')
      return <CheckCircle2 className="w-3.5 h-3.5 text-emerald shrink-0" />;
    if (cat === 'reject')
      return <XCircle className="w-3.5 h-3.5 text-ruby shrink-0" />;
    if (cat === 'line_error')
      return <AlertTriangle className="w-3.5 h-3.5 text-ruby shrink-0" />;
    return <Shield className="w-3.5 h-3.5 text-gold shrink-0" />;
  };

  return (
    <main className="flex-1 h-screen overflow-y-auto p-6 flex flex-col gap-5">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-headline text-[22px] font-semibold tracking-tight text-text-1">
            Agentes y actividad
          </h1>
          <p className="text-[13px] text-text-2 mt-0.5">
            Control de roles (Dueño / Superagente / Cajero), permisos por línea y
            auditoría operativa en vivo.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setAddOpen(true)}
          className="h-9 px-4 rounded-lg gold-gradient text-on-gold text-[12px] font-semibold inline-flex items-center gap-1.5"
        >
          <UserPlus className="w-3.5 h-3.5" />
          Nuevo operador
        </button>
      </header>

      {/* Tabla de Agentes */}
      <section className="rounded-xl border border-white/[0.06] bg-surface-1 overflow-hidden">
        <div className="px-4 py-3 border-b border-white/[0.06] flex items-center justify-between">
          <span className="text-[13px] font-semibold text-text-1">
            Equipo operativo ({scopedAgents.length})
          </span>
          <span className="text-[11px] text-text-3">
            Cajeros ven solo sus líneas asignadas
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-surface-2 border-b border-white/[0.06]">
              <tr>
                <th className="px-4 py-2.5 text-[11px] font-medium text-text-2 uppercase">
                  Operador
                </th>
                <th className="px-3 py-2.5 text-[11px] font-medium text-text-2 uppercase">
                  Rol
                </th>
                <th className="px-3 py-2.5 text-[11px] font-medium text-text-2 uppercase">
                  Red / Líneas
                </th>
                <th className="px-3 py-2.5 text-right text-[11px] font-medium text-text-2 uppercase">
                  Cargas hoy
                </th>
                <th className="px-3 py-2.5 text-right text-[11px] font-medium text-text-2 uppercase">
                  Cargado hoy
                </th>
                <th className="px-3 py-2.5 text-[11px] font-medium text-text-2 uppercase">
                  Estado
                </th>
                <th className="px-4 py-2.5 text-right text-[11px] font-medium text-text-2 uppercase">
                  Acciones
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.05] text-[12px]">
              {scopedAgents.map((ag) => (
                <tr key={ag.id} className="hover:bg-surface-2/60">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-text-1">{ag.name}</span>
                      {ag.isCurrentUser && (
                        <span className="rounded px-1.5 py-0.5 bg-gold/15 text-[10px] font-semibold text-gold">
                          Tú
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-text-3">
                      {ag.handle} · {ag.email}
                    </p>
                  </td>
                  <td className="px-3 py-3">
                    <span
                      className={`inline-flex rounded border px-2 py-0.5 text-[11px] font-medium ${roleBadgeStyle(
                        ag.role
                      )}`}
                    >
                      {ag.role}
                    </span>
                  </td>
                  <td className="px-3 py-3">
                    <p className="text-text-1 font-medium">{ag.network}</p>
                    <p className="text-[11px] text-text-2 truncate max-w-[220px]">
                      {ag.visibleLines === 'Todas'
                        ? 'Todas las líneas'
                        : ag.visibleLines.join(', ')}
                    </p>
                  </td>
                  <td className="px-3 py-3 text-right tabular-nums text-text-1 font-medium">
                    {ag.closedSalesToday}
                  </td>
                  <td className="px-3 py-3 text-right tabular-nums font-semibold text-gold">
                    {formatMoney(ag.loadedToday, currency, usdRate)}
                  </td>
                  <td className="px-3 py-3">
                    <button
                      type="button"
                      onClick={() => onToggleAgentStatus(ag.id)}
                      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${
                        ag.active
                          ? 'border-emerald/35 bg-emerald/15 text-emerald'
                          : 'border-white/[0.1] bg-surface-2 text-text-3'
                      }`}
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          ag.active ? 'bg-emerald' : 'bg-text-3'
                        }`}
                      />
                      {ag.active ? 'Activo' : 'Suspendido'}
                    </button>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => openPermissions(ag)}
                      className="h-7 px-2.5 rounded-md border border-white/[0.08] bg-surface-2 hover:border-gold/30 hover:text-gold text-[11px] font-medium text-text-1 inline-flex items-center gap-1 transition-colors"
                    >
                      <SlidersHorizontal className="w-3 h-3" />
                      Permisos
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Auditoría en vivo con filtros por categoría */}
      <section className="rounded-xl border border-white/[0.06] bg-surface-1 p-5 flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-headline text-[15px] font-semibold text-text-1">
              Auditoría en vivo
            </h2>
            <p className="text-[12px] text-text-2">
              Registro cronológico de aprobaciones, rechazos, Meta CAPI y alertas
              de líneas.
            </p>
          </div>

          <div className="flex flex-wrap gap-1 rounded-lg border border-white/[0.06] bg-surface-2 p-1">
            {(
              [
                { id: 'all', label: 'Todos' },
                { id: 'charge', label: 'Cargas aprobadas' },
                { id: 'reject', label: 'Rechazos' },
                { id: 'meta_capi', label: 'Meta CAPI' },
                { id: 'line_error', label: 'Errores de línea' },
              ] as { id: ActivityFilter; label: string }[]
            ).map((f) => {
              const active = activityFilter === f.id;
              return (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setActivityFilter(f.id)}
                  className={`rounded-md px-2.5 py-1 text-[11px] font-medium transition-all ${
                    active
                      ? 'gold-gradient text-on-gold font-semibold'
                      : 'text-text-2 hover:text-text-1'
                  }`}
                >
                  {f.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-col gap-4">
          {groupedActivities.length === 0 ? (
            <p className="text-[12px] text-text-3 py-6 text-center">
              Sin eventos en esta categoría.
            </p>
          ) : (
            groupedActivities.map((group) => (
              <div key={group.date} className="flex flex-col gap-1.5">
                <span className="font-mono text-[11px] text-text-3">
                  {group.date}
                </span>
                <div className="rounded-lg border border-white/[0.06] bg-surface-2 divide-y divide-white/[0.05]">
                  {group.items.map((act) => (
                    <div
                      key={act.id}
                      className="px-3.5 py-2.5 flex items-center justify-between gap-3 text-[12px]"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        {activityIcon(act.category)}
                        <p className="text-text-2 truncate">
                          <strong className="text-text-1 font-medium">
                            {act.actor}
                          </strong>{' '}
                          {act.description}
                        </p>
                      </div>
                      <div className="flex items-center gap-3 shrink-0">
                        <span className="font-mono text-[11px] text-text-3 tabular-nums">
                          {act.timestamp}
                        </span>
                        {act.targetSection && (
                          <button
                            type="button"
                            onClick={() =>
                              onOpenActivityTarget(act.targetSection, act.targetId)
                            }
                            className="h-6 px-2 rounded border border-white/[0.08] bg-surface-3 hover:border-gold/30 text-[11px] text-gold inline-flex items-center gap-1"
                          >
                            Ver
                            <ArrowUpRight className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>
      </section>

      {/* Modal Nuevo Operador */}
      {addOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setAddOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-white/[0.1] bg-surface-2 p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-white/[0.06]">
              <h3 className="font-headline text-[16px] font-semibold text-text-1">
                Alta de operador / cajero
              </h3>
              <button
                type="button"
                onClick={() => setAddOpen(false)}
                className="text-text-2 hover:text-text-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleCreateAgent} className="mt-4 flex flex-col gap-3">
              <div>
                <label className="block text-[12px] font-medium text-text-2 mb-1">
                  Nombre completo
                </label>
                <input
                  type="text"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="Ej: Martín Acosta"
                  className="w-full h-9 px-3 rounded-lg border border-white/[0.08] bg-surface-1 text-[13px] text-text-1 focus:outline-none focus:border-gold"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[12px] font-medium text-text-2 mb-1">
                    Usuario
                  </label>
                  <input
                    type="text"
                    required
                    value={newHandle}
                    onChange={(e) => setNewHandle(e.target.value)}
                    className="w-full h-9 px-3 rounded-lg border border-white/[0.08] bg-surface-1 text-[13px] text-text-1 focus:outline-none focus:border-gold"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-medium text-text-2 mb-1">
                    Rol
                  </label>
                  <select
                    value={newRole}
                    onChange={(e) => setNewRole(e.target.value as RoleView)}
                    className="w-full h-9 px-2.5 rounded-lg border border-white/[0.08] bg-surface-1 text-[13px] text-text-1"
                  >
                    <option value="Cajero">Cajero</option>
                    <option value="Superagente">Superagente</option>
                    <option value="Dueño">Dueño</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-[12px] font-medium text-text-2 mb-1">
                  Email corporativo
                </label>
                <input
                  type="email"
                  required
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  placeholder="martin@vertice-casino.ar"
                  className="w-full h-9 px-3 rounded-lg border border-white/[0.08] bg-surface-1 text-[13px] text-text-1 focus:outline-none focus:border-gold"
                />
              </div>
              <div>
                <label className="block text-[12px] font-medium text-text-2 mb-1">
                  Red asignada
                </label>
                <select
                  value={newNetwork}
                  onChange={(e) =>
                    setNewNetwork(
                      e.target.value as 'Red Principal' | 'Red Norte'
                    )
                  }
                  className="w-full h-9 px-2.5 rounded-lg border border-white/[0.08] bg-surface-1 text-[13px] text-text-1"
                >
                  <option value="Red Principal">Red Principal</option>
                  <option value="Red Norte">Red Norte</option>
                </select>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setAddOpen(false)}
                  className="h-9 px-4 rounded-lg border border-white/[0.08] bg-surface-3 text-[12px] text-text-1"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="h-9 px-4 rounded-lg gold-gradient text-on-gold text-[12px] font-semibold"
                >
                  Crear operador
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Permisos de Líneas */}
      {permTarget && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setPermTarget(null)}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-white/[0.1] bg-surface-2 p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="font-headline text-[16px] font-semibold text-text-1">
              Líneas visibles para {permTarget.name}
            </h3>
            <div className="mt-4 flex flex-col gap-2.5">
              <label className="flex items-center gap-2 text-[13px] text-text-1 cursor-pointer">
                <input
                  type="checkbox"
                  checked={allLinesMode}
                  onChange={(e) => setAllLinesMode(e.target.checked)}
                  className="rounded border-white/20 bg-surface-1 text-gold"
                />
                Acceso total a todas las líneas
              </label>

              {!allLinesMode && (
                <div className="rounded-lg border border-white/[0.06] bg-surface-1 p-3 flex flex-col gap-2 max-h-48 overflow-y-auto">
                  {lines
                    .filter((l) => !l.archived)
                    .map((line) => {
                      const checked = selectedLines.includes(line.name);
                      return (
                        <label
                          key={line.id}
                          className="flex items-center gap-2 text-[12px] text-text-2 cursor-pointer"
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() =>
                              setSelectedLines((prev) =>
                                prev.includes(line.name)
                                  ? prev.filter((x) => x !== line.name)
                                  : [...prev, line.name]
                              )
                            }
                            className="rounded border-white/20 bg-surface-2 text-gold"
                          />
                          <span>{line.name}</span>
                        </label>
                      );
                    })}
                </div>
              )}
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setPermTarget(null)}
                className="h-8 px-3 rounded-lg border border-white/[0.08] bg-surface-3 text-[12px] text-text-1"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => {
                  onUpdateAgentLines(
                    permTarget.id,
                    allLinesMode ? 'Todas' : selectedLines
                  );
                  setPermTarget(null);
                }}
                className="h-8 px-3.5 rounded-lg gold-gradient text-on-gold text-[12px] font-semibold inline-flex items-center gap-1"
              >
                <Check className="w-3.5 h-3.5" />
                Guardar
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

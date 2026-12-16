'use client';

import React, { useState, useMemo } from 'react';
import { X, Check } from 'lucide-react';
import {
  ActivityEvent,
  AgentItem,
  NavSection,
  NetworkFilter,
  RoleView,
  WhatsAppLine,
} from '@/lib/types';

interface AgentsViewProps {
  agents: AgentItem[];
  activities: ActivityEvent[];
  lines: WhatsAppLine[];
  networkFilter: NetworkFilter;
  onAddAgent: (agent: Omit<AgentItem, 'id'>) => void;
  onUpdateAgentLines: (
    agentId: string,
    visibleLines: 'Todas' | string[]
  ) => void;
  onToggleAgentStatus: (agentId: string) => void;
  onResetPassword: (agentId: string, newPass: string) => void;
  onOpenActivityTarget: (section?: NavSection, targetId?: string) => void;
}

export default function AgentsView({
  agents,
  activities,
  lines,
  networkFilter,
  onAddAgent,
  onUpdateAgentLines,
  onToggleAgentStatus,
  onResetPassword,
  onOpenActivityTarget,
}: AgentsViewProps) {
  const [newModalOpen, setNewModalOpen] = useState(false);
  const [linesModalAgentId, setLinesModalAgentId] = useState<string | null>(
    null
  );
  const [passwordAgentId, setPasswordAgentId] = useState<string | null>(null);

  // New agent form
  const [name, setName] = useState('');
  const [handle, setHandle] = useState('@');
  const [email, setEmail] = useState('');
  const [network, setNetwork] = useState<'Red principal' | 'Z1'>(
    'Red principal'
  );
  const [role, setRole] = useState<RoleView>('Agente / Cajero');

  // Password reset state
  const [newPassword, setNewPassword] = useState('');

  // Lines edit state
  const [allLinesMode, setAllLinesMode] = useState(true);
  const [selectedLineNames, setSelectedLineNames] = useState<string[]>([]);

  const scopedAgents = useMemo(() => {
    if (networkFilter === 'all') return agents;
    return agents.filter((a) => a.network === networkFilter);
  }, [agents, networkFilter]);

  const activeLineNames = useMemo(
    () => lines.filter((l) => !l.archived).map((l) => l.name),
    [lines]
  );

  const openLinesEditor = (agent: AgentItem) => {
    if (agent.visibleLines === 'Todas') {
      setAllLinesMode(true);
      setSelectedLineNames(activeLineNames);
    } else {
      setAllLinesMode(false);
      setSelectedLineNames(agent.visibleLines);
    }
    setLinesModalAgentId(agent.id);
  };

  const handleSaveLines = () => {
    if (!linesModalAgentId) return;
    onUpdateAgentLines(
      linesModalAgentId,
      allLinesMode ? 'Todas' : selectedLineNames
    );
    setLinesModalAgentId(null);
  };

  const handleCreateAgent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;
    onAddAgent({
      name: name.trim(),
      handle: handle.startsWith('@') ? handle.trim() : `@${handle.trim()}`,
      email: email.trim(),
      network,
      role,
      visibleLines:
        role === 'Agente / Cajero'
          ? activeLineNames.slice(0, 2)
          : 'Todas',
      active: true,
    });
    setName('');
    setHandle('@');
    setEmail('');
    setNewModalOpen(false);
  };

  const handleSavePassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (!passwordAgentId || newPassword.length < 4) return;
    onResetPassword(passwordAgentId, newPassword);
    setNewPassword('');
    setPasswordAgentId(null);
  };

  const linesModalAgent = agents.find((a) => a.id === linesModalAgentId);
  const passwordModalAgent = agents.find((a) => a.id === passwordAgentId);

  return (
    <main className="flex-1 min-w-0 p-6 flex flex-col gap-6">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-headline text-[24px] leading-[32px] tracking-[-0.3px] font-semibold text-text-1">
            Agentes y actividad
          </h1>
          <p className="font-body text-[13px] text-text-2">
            Permisos por red, líneas visibles por operador y registro de
            eventos.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setNewModalOpen(true)}
          className="h-8 px-3 rounded-[6px] bg-accent hover:bg-accent/90 font-label text-[13px] font-medium text-on-accent transition-colors"
        >
          + Nuevo agente
        </button>
      </header>

      {/* Tabla Agentes */}
      <div className="w-full overflow-x-auto rounded-[10px] border border-border-subtle bg-surface-1">
        <table className="w-full border-collapse text-left">
          <thead className="border-b border-border-subtle bg-surface-2">
            <tr>
              <th scope="col" className="px-3 py-2.5">
                <span className="font-label text-[12px] font-medium text-text-2 uppercase">
                  Agente
                </span>
              </th>
              <th scope="col" className="px-3 py-2.5">
                <span className="font-label text-[12px] font-medium text-text-2 uppercase">
                  Red
                </span>
              </th>
              <th scope="col" className="px-3 py-2.5">
                <span className="font-label text-[12px] font-medium text-text-2 uppercase">
                  Rango
                </span>
              </th>
              <th scope="col" className="px-3 py-2.5">
                <span className="font-label text-[12px] font-medium text-text-2 uppercase">
                  Líneas que ve
                </span>
              </th>
              <th scope="col" className="px-3 py-2.5">
                <span className="font-label text-[12px] font-medium text-text-2 uppercase">
                  Estado
                </span>
              </th>
              <th scope="col" className="px-3 py-2.5 text-right">
                <span className="font-label text-[12px] font-medium text-text-2 uppercase">
                  Acciones
                </span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border-subtle">
            {scopedAgents.map((agent) => {
              const linesLabel =
                agent.visibleLines === 'Todas'
                  ? 'Todas'
                  : `${agent.visibleLines.length} línea${
                      agent.visibleLines.length === 1 ? '' : 's'
                    }`;
              return (
                <tr key={agent.id} className="hover:bg-surface-2/40 transition-colors">
                  <td className="px-3 py-3">
                    <p className="font-label text-[13px] font-medium text-text-1">
                      {agent.name}{' '}
                      {agent.isCurrentUser && (
                        <span className="text-accent-soft">(vos)</span>
                      )}
                    </p>
                    <p className="font-label text-[12px] text-text-2">
                      {agent.handle} · {agent.email}
                    </p>
                  </td>
                  <td className="px-3 py-3">
                    <span className="font-body text-[13px] text-text-1">
                      {agent.network}
                    </span>
                  </td>
                  <td className="px-3 py-3">
                    {agent.role === 'Dueño' ? (
                      <span className="rounded-[6px] bg-surface-3 px-2 py-0.5 font-label text-[12px] font-medium text-accent-soft">
                        Dueño
                      </span>
                    ) : (
                      <span className="rounded-[6px] border border-border-strong bg-surface-2 px-2 py-0.5 font-label text-[12px] font-medium text-text-1">
                        {agent.role}
                      </span>
                    )}
                  </td>
                  <td className="px-3 py-3">
                    <span className="font-body text-[13px] text-text-1">
                      {linesLabel}
                      {agent.role !== 'Dueño' && (
                        <>
                          {' '}
                          ·{' '}
                          <button
                            type="button"
                            onClick={() => openLinesEditor(agent)}
                            className="text-accent-soft hover:underline"
                          >
                            cambiar
                          </button>
                        </>
                      )}
                    </span>
                  </td>
                  <td className="px-3 py-3">
                    {agent.isCurrentUser ? (
                      <span className="font-label text-[12px] font-medium text-success">
                        Activo
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onToggleAgentStatus(agent.id)}
                        className={`font-label text-[12px] font-medium hover:underline ${
                          agent.active ? 'text-success' : 'text-text-3'
                        }`}
                      >
                        {agent.active ? 'Activo' : 'Pausado'}
                      </button>
                    )}
                  </td>
                  <td className="px-3 py-3 text-right">
                    {agent.isCurrentUser ? (
                      <span className="font-label text-[12px] text-text-2">
                        —
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setNewPassword('');
                          setPasswordAgentId(agent.id);
                        }}
                        className="rounded-[6px] border border-border-strong bg-surface-2 hover:bg-surface-3 px-2.5 py-1 font-label text-[12px] font-medium text-text-1 transition-colors"
                      >
                        Contraseña
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Registro de actividad */}
      <section className="flex flex-col gap-2">
        <h2 className="font-headline text-[16px] font-semibold text-text-1">
          Registro de actividad
        </h2>
        <div className="rounded-[10px] border border-border-subtle bg-surface-1 divide-y divide-border-subtle">
          <div className="p-4 flex flex-col gap-2.5">
            <span className="font-label text-[12px] font-medium text-text-2 uppercase">
              {activities[0]?.dateGroup || '16/12/2026'}
            </span>
            {activities.map((act) => (
              <div
                key={act.id}
                className="flex items-center justify-between gap-3 py-0.5"
              >
                <p
                  className={`font-body text-[13px] ${
                    act.tone === 'danger' ? 'text-danger' : 'text-text-2'
                  }`}
                >
                  <strong className="text-text-1 font-medium">
                    {act.actor}
                  </strong>{' '}
                  {act.description}
                </p>
                <button
                  type="button"
                  onClick={() =>
                    onOpenActivityTarget(act.targetSection, act.targetId)
                  }
                  className="font-label text-[12px] font-medium text-accent-soft hover:underline shrink-0"
                >
                  Abrir
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Modal Nuevo Agente */}
      {newModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-[2px] flex items-center justify-center p-4"
          onClick={() => setNewModalOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-[14px] border border-border-strong bg-surface-1 p-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-border-subtle">
              <h3 className="font-headline text-[16px] font-semibold text-text-1">
                Agregar nuevo agente
              </h3>
              <button
                type="button"
                onClick={() => setNewModalOpen(false)}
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
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ej: Sofía Álvarez"
                  className="w-full h-9 px-3 rounded-[6px] border border-border-strong bg-surface-2 text-[13px] text-text-1 focus:outline-none focus:border-accent"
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
                    value={handle}
                    onChange={(e) => setHandle(e.target.value)}
                    placeholder="@sofialvarez"
                    className="w-full h-9 px-3 rounded-[6px] border border-border-strong bg-surface-2 text-[13px] text-text-1 focus:outline-none focus:border-accent"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-medium text-text-2 mb-1">
                    Email
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="sofia@vertice-demo.ar"
                    className="w-full h-9 px-3 rounded-[6px] border border-border-strong bg-surface-2 text-[13px] text-text-1 focus:outline-none focus:border-accent"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[12px] font-medium text-text-2 mb-1">
                    Red
                  </label>
                  <select
                    value={network}
                    onChange={(e) =>
                      setNetwork(e.target.value as 'Red principal' | 'Z1')
                    }
                    className="w-full h-9 px-2.5 rounded-[6px] border border-border-strong bg-surface-2 text-[13px] text-text-1"
                  >
                    <option value="Red principal">Red principal</option>
                    <option value="Z1">Z1</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[12px] font-medium text-text-2 mb-1">
                    Rango
                  </label>
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value as RoleView)}
                    className="w-full h-9 px-2.5 rounded-[6px] border border-border-strong bg-surface-2 text-[13px] text-text-1"
                  >
                    <option value="Superagente">Superagente</option>
                    <option value="Agente / Cajero">Agente / Cajero</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setNewModalOpen(false)}
                  className="h-8 px-3 rounded-[6px] border border-border-strong bg-surface-2 text-[13px] font-medium text-text-1"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="h-8 px-4 rounded-[6px] bg-accent text-on-accent text-[13px] font-medium"
                >
                  Crear agente
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Líneas visibles */}
      {linesModalAgent && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-[2px] flex items-center justify-center p-4"
          onClick={() => setLinesModalAgentId(null)}
        >
          <div
            className="w-full max-w-sm rounded-[14px] border border-border-strong bg-surface-1 p-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-border-subtle">
              <div>
                <h3 className="font-headline text-[16px] font-semibold text-text-1">
                  Líneas visibles
                </h3>
                <p className="text-[12px] text-text-2">{linesModalAgent.name}</p>
              </div>
              <button
                type="button"
                onClick={() => setLinesModalAgentId(null)}
                className="text-text-2 hover:text-text-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="py-4 flex flex-col gap-2">
              <label className="flex items-center gap-2 p-2 rounded-[6px] border border-border-subtle bg-surface-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={allLinesMode}
                  onChange={(e) => setAllLinesMode(e.target.checked)}
                  className="rounded border-border-strong bg-surface-1 text-accent"
                />
                <span className="text-[13px] font-medium text-text-1">
                  Todas las líneas de la red
                </span>
              </label>

              {!allLinesMode && (
                <div className="flex flex-col gap-1.5 mt-1 max-h-48 overflow-y-auto">
                  {activeLineNames.map((lineName) => {
                    const checked = selectedLineNames.includes(lineName);
                    return (
                      <button
                        key={lineName}
                        type="button"
                        onClick={() =>
                          setSelectedLineNames((prev) =>
                            checked
                              ? prev.filter((x) => x !== lineName)
                              : [...prev, lineName]
                          )
                        }
                        className="px-3 py-2 rounded-[6px] border border-border-subtle bg-surface-2 flex items-center justify-between text-[13px] text-text-1 hover:border-border-strong"
                      >
                        <span>{lineName}</span>
                        {checked && (
                          <Check className="w-4 h-4 text-accent-soft" />
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setLinesModalAgentId(null)}
                className="h-8 px-3 rounded-[6px] border border-border-strong bg-surface-2 text-[12px] font-medium text-text-1"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleSaveLines}
                className="h-8 px-4 rounded-[6px] bg-accent text-on-accent text-[12px] font-medium"
              >
                Guardar permisos
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Contraseña */}
      {passwordModalAgent && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-[2px] flex items-center justify-center p-4"
          onClick={() => setPasswordAgentId(null)}
        >
          <div
            className="w-full max-w-sm rounded-[14px] border border-border-strong bg-surface-1 p-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-border-subtle">
              <div>
                <h3 className="font-headline text-[16px] font-semibold text-text-1">
                  Restablecer contraseña
                </h3>
                <p className="text-[12px] text-text-2">
                  {passwordModalAgent.name}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPasswordAgentId(null)}
                className="text-text-2 hover:text-text-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSavePassword} className="mt-4 flex flex-col gap-3">
              <div>
                <label className="block text-[12px] font-medium text-text-2 mb-1">
                  Nueva contraseña temporal
                </label>
                <input
                  type="password"
                  required
                  minLength={4}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Mínimo 4 caracteres"
                  className="w-full h-9 px-3 rounded-[6px] border border-border-strong bg-surface-2 text-[13px] text-text-1 focus:outline-none focus:border-accent"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setPasswordAgentId(null)}
                  className="h-8 px-3 rounded-[6px] border border-border-strong bg-surface-2 text-[12px] font-medium text-text-1"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="h-8 px-4 rounded-[6px] bg-accent text-on-accent text-[12px] font-medium"
                >
                  Actualizar clave
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}

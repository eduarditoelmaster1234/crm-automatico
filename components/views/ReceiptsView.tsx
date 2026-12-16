'use client';

import React, { useState, useMemo } from 'react';
import {
  ShieldCheck,
  RefreshCw,
  Search,
  ChevronDown,
  X,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
  MessageSquare,
} from 'lucide-react';
import {
  AIModelId,
  NetworkFilter,
  ReceiptItem,
  ReceiptTabStatus,
} from '@/lib/types';
import { formatARS } from '@/lib/seed-data';

interface ReceiptsViewProps {
  receipts: ReceiptItem[];
  networkFilter: NetworkFilter;
  selectedAIModel: AIModelId;
  selectedReceiptId: string | null;
  onSelectReceiptId: (id: string | null) => void;
  onApproveReceipts: (ids: string[], customAmount?: number) => void;
  onRejectReceipt: (id: string, reason: string) => void;
  onReanalyzeReceipt: (id: string) => void;
  onJumpToChat: (chatId: string) => void;
  onRefresh: () => void;
}

export default function ReceiptsView({
  receipts,
  networkFilter,
  selectedAIModel,
  selectedReceiptId,
  onSelectReceiptId,
  onApproveReceipts,
  onRejectReceipt,
  onReanalyzeReceipt,
  onJumpToChat,
  onRefresh,
}: ReceiptsViewProps) {
  const [activeTab, setActiveTab] = useState<ReceiptTabStatus>('pending');
  const [searchQuery, setSearchQuery] = useState('');
  const [agentFilter, setAgentFilter] = useState('Todos los agentes');
  const [lineFilter, setLineFilter] = useState('Todas las líneas');
  const [bankFilter, setBankFilter] = useState('Todos los bancos');
  const [checkedIds, setCheckedIds] = useState<string[]>(['rec-780293']);
  const [refreshing, setRefreshing] = useState(false);

  // Modal state for selected receipt
  const [editAmount, setEditAmount] = useState('');
  const [rejectReason, setRejectReason] = useState('No entró el dinero');
  const [showRejectBox, setShowRejectBox] = useState(false);

  const networkScoped = useMemo(() => {
    if (networkFilter === 'all') return receipts;
    return receipts.filter((r) => r.network === networkFilter);
  }, [receipts, networkFilter]);

  const counts = useMemo(() => {
    const pending = networkScoped.filter((r) => r.status === 'pending');
    const invalid = networkScoped.filter((r) => r.status === 'invalid');
    const approved = networkScoped.filter((r) => r.status === 'approved');
    const totalPendingAmount = pending.reduce(
      (acc, r) => acc + (r.amount || 0),
      0
    );
    return {
      pendingCount: pending.length,
      invalidCount: invalid.length,
      approvedCount: approved.length,
      totalPendingAmount,
    };
  }, [networkScoped]);

  const agents = useMemo(
    () => [
      'Todos los agentes',
      ...Array.from(new Set(networkScoped.map((r) => r.agentName))),
    ],
    [networkScoped]
  );
  const lines = useMemo(
    () => [
      'Todas las líneas',
      ...Array.from(new Set(networkScoped.map((r) => r.lineName))),
    ],
    [networkScoped]
  );
  const banks = useMemo(
    () => [
      'Todos los bancos',
      ...Array.from(new Set(networkScoped.map((r) => r.bank))),
    ],
    [networkScoped]
  );

  const filteredReceipts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return networkScoped.filter((r) => {
      if (r.status !== activeTab) return false;
      if (agentFilter !== 'Todos los agentes' && r.agentName !== agentFilter)
        return false;
      if (lineFilter !== 'Todas las líneas' && r.lineName !== lineFilter)
        return false;
      if (bankFilter !== 'Todos los bancos' && r.bank !== bankFilter)
        return false;
      if (
        q &&
        !r.clientName.toLowerCase().includes(q) &&
        !r.operationId.toLowerCase().includes(q) &&
        !r.summaryAI.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [
    networkScoped,
    activeTab,
    agentFilter,
    lineFilter,
    bankFilter,
    searchQuery,
  ]);

  const activeCheckedIds = useMemo(
    () =>
      checkedIds.filter((id) => filteredReceipts.some((r) => r.id === id)),
    [checkedIds, filteredReceipts]
  );

  const allVisibleChecked =
    filteredReceipts.length > 0 &&
    filteredReceipts.every((r) => activeCheckedIds.includes(r.id));

  const toggleAllVisible = () => {
    if (allVisibleChecked) {
      setCheckedIds([]);
    } else {
      setCheckedIds(filteredReceipts.map((r) => r.id));
    }
  };

  const toggleOne = (id: string) => {
    setCheckedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const inspectedReceipt = useMemo(
    () => receipts.find((r) => r.id === selectedReceiptId) || null,
    [receipts, selectedReceiptId]
  );

  const openModal = (rec: ReceiptItem) => {
    setEditAmount(rec.amount ? String(rec.amount) : '');
    setShowRejectBox(false);
    onSelectReceiptId(rec.id);
  };

  const handleRefresh = () => {
    setRefreshing(true);
    onRefresh();
    setTimeout(() => setRefreshing(false), 350);
  };

  const modelBadge =
    selectedAIModel === 'haiku-5.5'
      ? 'Haiku 5.5'
      : selectedAIModel === 'sonnet-5.5'
        ? 'Sonnet 5.5'
        : 'Opus 5.5';

  return (
    <main className="flex-1 min-w-0 p-6 flex flex-col gap-4">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex flex-col gap-1.5">
          <h1 className="font-headline text-[24px] leading-[32px] tracking-[-0.3px] font-semibold text-text-1">
            Comprobantes y auditoría IA
          </h1>
          <div className="inline-flex items-center gap-2 rounded-[6px] border border-border-strong bg-surface-2 px-3 py-1.5">
            <ShieldCheck className="w-4 h-4 text-accent-soft shrink-0" />
            <span className="font-body text-[13px] text-text-1">
              La IA nunca registra cargas. Solo lee y advierte. La carga la
              confirma siempre una persona.
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <div className="rounded-[6px] border border-border-subtle bg-surface-1 px-3 py-1.5 flex items-center gap-3">
            <span className="font-label text-[12px] font-medium text-warning tabular-nums">
              Pendientes: {counts.pendingCount}
            </span>
            <span className="font-label text-[12px] font-medium text-success tabular-nums">
              Aprobados: {counts.approvedCount}
            </span>
            <span className="font-label text-[12px] font-medium text-text-1 tabular-nums">
              Leído: {formatARS(counts.totalPendingAmount)}
            </span>
          </div>
          <button
            type="button"
            onClick={handleRefresh}
            className="h-8 px-3 rounded-[6px] border border-border-strong bg-surface-2 hover:bg-surface-3 font-label text-[13px] font-medium text-text-1 flex items-center gap-1.5 transition-colors whitespace-nowrap"
          >
            <RefreshCw
              className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`}
            />
            <span>Actualizar</span>
          </button>
        </div>
      </header>

      {/* Tabs + Filtros */}
      <section className="rounded-[10px] border border-border-subtle bg-surface-1 p-3 flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex rounded-[6px] border border-border-subtle bg-surface-2 p-1 gap-1">
            <button
              type="button"
              onClick={() => setActiveTab('pending')}
              className={`rounded-[6px] px-2.5 py-1 font-label text-[12px] font-medium tabular-nums transition-colors ${
                activeTab === 'pending'
                  ? 'bg-accent text-on-accent'
                  : 'text-text-2 hover:text-text-1'
              }`}
            >
              Sin carga · pendientes ({counts.pendingCount})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('invalid')}
              className={`rounded-[6px] px-2.5 py-1 font-label text-[12px] font-medium tabular-nums transition-colors ${
                activeTab === 'invalid'
                  ? 'bg-accent text-on-accent'
                  : 'text-text-2 hover:text-text-1'
              }`}
            >
              Sin carga · inválidos ({counts.invalidCount})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('approved')}
              className={`rounded-[6px] px-2.5 py-1 font-label text-[12px] font-medium tabular-nums transition-colors ${
                activeTab === 'approved'
                  ? 'bg-accent text-on-accent'
                  : 'text-text-2 hover:text-text-1'
              }`}
            >
              Con carga ({counts.approvedCount})
            </button>
          </div>

          <div className="flex items-center gap-2">
            <span className="font-label text-[12px] font-medium text-text-2 tabular-nums">
              {activeCheckedIds.length} seleccionados
            </span>
            {activeTab === 'pending' && activeCheckedIds.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  onApproveReceipts(activeCheckedIds);
                  setCheckedIds([]);
                }}
                className="h-7 px-2.5 rounded-[6px] bg-accent hover:bg-accent/90 font-label text-[12px] font-medium text-on-accent transition-colors"
              >
                Aprobar lote
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
          <div className="h-8 px-2.5 rounded-[6px] border border-border-strong bg-surface-2 flex items-center gap-1.5 focus-within:border-accent">
            <Search className="w-4 h-4 text-text-2 shrink-0" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar cliente u operación..."
              className="flex-1 bg-transparent font-label text-[12px] text-text-1 placeholder:text-text-2 focus:outline-none min-w-0"
            />
          </div>

          <div className="relative">
            <select
              value={agentFilter}
              onChange={(e) => setAgentFilter(e.target.value)}
              className="w-full h-8 pl-2.5 pr-7 rounded-[6px] border border-border-strong bg-surface-2 font-label text-[12px] font-medium text-text-1 appearance-none focus:outline-none focus:border-accent"
            >
              {agents.map((ag) => (
                <option key={ag} value={ag} className="bg-surface-2">
                  {ag}
                </option>
              ))}
            </select>
            <ChevronDown className="w-3.5 h-3.5 text-text-2 pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2" />
          </div>

          <div className="relative">
            <select
              value={lineFilter}
              onChange={(e) => setLineFilter(e.target.value)}
              className="w-full h-8 pl-2.5 pr-7 rounded-[6px] border border-border-strong bg-surface-2 font-label text-[12px] font-medium text-text-1 appearance-none focus:outline-none focus:border-accent"
            >
              {lines.map((ln) => (
                <option key={ln} value={ln} className="bg-surface-2">
                  {ln}
                </option>
              ))}
            </select>
            <ChevronDown className="w-3.5 h-3.5 text-text-2 pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2" />
          </div>

          <div className="relative">
            <select
              value={bankFilter}
              onChange={(e) => setBankFilter(e.target.value)}
              className="w-full h-8 pl-2.5 pr-7 rounded-[6px] border border-border-strong bg-surface-2 font-label text-[12px] font-medium text-text-1 appearance-none focus:outline-none focus:border-accent"
            >
              {banks.map((bk) => (
                <option key={bk} value={bk} className="bg-surface-2">
                  {bk}
                </option>
              ))}
            </select>
            <ChevronDown className="w-3.5 h-3.5 text-text-2 pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2" />
          </div>
        </div>
      </section>

      {/* Tabla Comprobantes */}
      <div className="w-full overflow-x-auto rounded-[10px] border border-border-subtle bg-surface-1">
        <table className="w-full border-collapse text-left">
          <thead className="border-b border-border-subtle bg-surface-2">
            <tr>
              <th scope="col" className="w-10 px-3 py-2.5">
                <input
                  type="checkbox"
                  checked={allVisibleChecked}
                  onChange={toggleAllVisible}
                  aria-label="Seleccionar todos"
                  className="rounded border-border-strong bg-surface-1 text-accent focus:ring-accent"
                />
              </th>
              <th scope="col" className="px-3 py-2.5">
                <span className="font-label text-[12px] font-medium text-text-2 uppercase">
                  Cliente · Resumen IA
                </span>
              </th>
              <th scope="col" className="px-3 py-2.5">
                <span className="font-label text-[12px] font-medium text-text-2 uppercase">
                  Agente
                </span>
              </th>
              <th scope="col" className="px-3 py-2.5 text-right">
                <span className="font-label text-[12px] font-medium text-text-2 uppercase">
                  Monto leído
                </span>
              </th>
              <th scope="col" className="px-3 py-2.5">
                <span className="font-label text-[12px] font-medium text-text-2 uppercase">
                  Banco · Operación
                </span>
              </th>
              <th scope="col" className="px-3 py-2.5">
                <span className="font-label text-[12px] font-medium text-text-2 uppercase">
                  Avisos
                </span>
              </th>
              <th scope="col" className="px-3 py-2.5">
                <span className="font-label text-[12px] font-medium text-text-2 uppercase">
                  Espera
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
            {filteredReceipts.length === 0 ? (
              <tr>
                <td colSpan={8} className="px-4 py-10 text-center text-[13px] text-text-2">
                  No hay comprobantes en esta categoría con los filtros actuales.
                </td>
              </tr>
            ) : (
              filteredReceipts.map((rec) => {
                const isChecked = activeCheckedIds.includes(rec.id);
                const canQuickApprove =
                  rec.status === 'pending' &&
                  rec.warnings.length === 0 &&
                  rec.amount !== null;
                return (
                  <tr
                    key={rec.id}
                    aria-selected={isChecked}
                    className={`transition-colors ${
                      isChecked ? 'bg-surface-2' : 'hover:bg-surface-2/50'
                    }`}
                  >
                    <td className="px-3 py-3">
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => toggleOne(rec.id)}
                        aria-label={`Seleccionar ${rec.operationId}`}
                        className="rounded border-border-strong bg-surface-1 text-accent focus:ring-accent"
                      />
                    </td>
                    <td className="px-3 py-3">
                      <p className="font-label text-[13px] font-medium text-text-1">
                        {rec.clientName}
                      </p>
                      <p className="font-body text-[13px] text-text-2">
                        {rec.summaryAI}
                      </p>
                    </td>
                    <td className="px-3 py-3">
                      <span className="font-body text-[13px] text-text-2 whitespace-nowrap">
                        {rec.agentName}
                      </span>
                    </td>
                    <td className="px-3 py-3 text-right">
                      <span
                        className={`font-label text-[13px] font-medium tabular-nums whitespace-nowrap ${
                          rec.amount === null ? 'text-warning' : 'text-text-1'
                        }`}
                      >
                        {rec.amountDisplay}
                      </span>
                    </td>
                    <td className="px-3 py-3">
                      <p className="font-body text-[13px] text-text-1 whitespace-nowrap">
                        {rec.bank}
                      </p>
                      <p className="font-mono text-[12px] font-medium text-text-2">
                        {rec.operationId}
                      </p>
                    </td>
                    <td className="px-3 py-3">
                      {rec.warnings.length === 0 ? (
                        <span className="font-label text-[12px] text-text-2">
                          {rec.status === 'approved'
                            ? 'Verificado'
                            : 'Sin avisos'}
                        </span>
                      ) : (
                        <div className="flex flex-wrap gap-1">
                          {rec.warnings.map((w) => (
                            <span
                              key={w.label}
                              className={`rounded-[6px] border bg-surface-2 px-2 py-0.5 font-label text-[12px] font-medium whitespace-nowrap ${
                                w.tone === 'danger'
                                  ? 'border-danger text-danger'
                                  : 'border-warning text-warning'
                              }`}
                            >
                              {w.label}
                            </span>
                          ))}
                        </div>
                      )}
                    </td>
                    <td className="px-3 py-3">
                      <span
                        className={`rounded-[6px] px-2 py-0.5 font-label text-[12px] font-medium tabular-nums whitespace-nowrap ${
                          rec.waitUrgent
                            ? 'bg-surface-2 text-danger'
                            : rec.status === 'approved'
                              ? 'bg-surface-3 text-success'
                              : 'bg-surface-3 text-text-2'
                        }`}
                      >
                        {rec.waitLabel}
                      </span>
                    </td>
                    <td className="px-3 py-3 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        {canQuickApprove && (
                          <button
                            type="button"
                            onClick={() => onApproveReceipts([rec.id])}
                            className="rounded-[6px] bg-accent hover:bg-accent/90 px-2.5 py-1 font-label text-[12px] font-medium text-on-accent transition-colors"
                          >
                            Aprobar
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => openModal(rec)}
                          className="rounded-[6px] border border-border-strong bg-surface-2 hover:bg-surface-3 px-2.5 py-1 font-label text-[12px] font-medium text-text-1 transition-colors"
                        >
                          Ver
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Modal de detalle y auditoría */}
      {inspectedReceipt && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-[2px] flex items-center justify-center p-4"
          onClick={() => onSelectReceiptId(null)}
        >
          <div
            className="w-full max-w-2xl rounded-[14px] border border-border-strong bg-surface-1 shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 border-b border-border-subtle flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-headline text-[16px] font-semibold text-text-1">
                    Auditoría de comprobante · {inspectedReceipt.operationId}
                  </h3>
                  <span className="rounded-[6px] bg-surface-3 px-2 py-0.5 font-mono text-[11px] text-accent-soft">
                    {modelBadge} · {inspectedReceipt.confidence}% conf.
                  </span>
                </div>
                <p className="text-[12px] text-text-2 mt-0.5">
                  {inspectedReceipt.clientName} · {inspectedReceipt.lineName} ({inspectedReceipt.network})
                </p>
              </div>
              <button
                type="button"
                onClick={() => onSelectReceiptId(null)}
                className="text-text-2 hover:text-text-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Vista simulada del comprobante bancario */}
              <div className="rounded-[10px] border border-border-strong bg-surface-2 p-4 flex flex-col justify-between gap-3">
                <div className="flex items-center justify-between border-b border-border-subtle pb-2">
                  <span className="font-headline text-[14px] font-semibold text-text-1">
                    {inspectedReceipt.bank}
                  </span>
                  <span className="font-mono text-[11px] text-text-2">
                    Comprobante de transferencia
                  </span>
                </div>
                <div className="py-3 text-center border-b border-border-subtle">
                  <p className="text-[11px] uppercase text-text-3">
                    Importe transferido
                  </p>
                  <p
                    className={`font-kpi text-[28px] font-semibold tabular-nums mt-1 ${
                      inspectedReceipt.amount === null
                        ? 'text-warning'
                        : 'text-text-1'
                    }`}
                  >
                    {inspectedReceipt.amountDisplay}
                  </p>
                </div>
                <div className="flex flex-col gap-2 text-[12px]">
                  <div className="flex justify-between">
                    <span className="text-text-2">Titular origen</span>
                    <span className="text-text-1 font-medium text-right">
                      {inspectedReceipt.holderName}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-text-2">Fecha y hora</span>
                    <span className="text-text-1 font-mono text-[11px]">
                      {inspectedReceipt.extractedDate}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-text-2">Operación</span>
                    <span className="text-text-1 font-mono text-[11px]">
                      {inspectedReceipt.operationId}
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onReanalyzeReceipt(inspectedReceipt.id)}
                  className="mt-1 h-8 px-3 rounded-[6px] border border-border-strong bg-surface-3 hover:bg-surface-1 text-[12px] font-medium text-accent-soft inline-flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Re-analizar con {modelBadge}</span>
                </button>
              </div>

              {/* Decisión humana */}
              <div className="flex flex-col justify-between gap-3">
                <div className="flex flex-col gap-3">
                  <div className="rounded-[8px] border border-border-subtle bg-surface-2 p-3">
                    <p className="text-[11px] font-medium uppercase text-text-3 mb-1">
                      Resumen IA
                    </p>
                    <p className="text-[13px] text-text-1 leading-[18px]">
                      {inspectedReceipt.summaryAI}
                    </p>
                  </div>

                  {inspectedReceipt.warnings.length > 0 && (
                    <div className="rounded-[8px] border border-danger/40 bg-surface-2 p-3 flex flex-col gap-1.5">
                      <p className="text-[11px] font-medium uppercase text-danger flex items-center gap-1">
                        <AlertTriangle className="w-3.5 h-3.5" />
                        Advertencias detectadas
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {inspectedReceipt.warnings.map((w) => (
                          <span
                            key={w.label}
                            className={`rounded-[6px] border px-2 py-0.5 text-[11px] font-medium ${
                              w.tone === 'danger'
                                ? 'border-danger text-danger'
                                : 'border-warning text-warning'
                            }`}
                          >
                            {w.label}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {inspectedReceipt.status === 'pending' && (
                    <div>
                      <label className="block text-[12px] font-medium text-text-2 mb-1">
                        Confirmar o corregir monto a acreditar (ARS)
                      </label>
                      <input
                        type="number"
                        value={editAmount}
                        onChange={(e) => setEditAmount(e.target.value)}
                        placeholder="Ej: 45000"
                        className="w-full h-9 px-3 rounded-[6px] border border-border-strong bg-surface-2 text-[13px] text-text-1 tabular-nums focus:outline-none focus:border-accent"
                      />
                    </div>
                  )}

                  {showRejectBox && inspectedReceipt.status === 'pending' && (
                    <div className="rounded-[8px] border border-danger bg-surface-2 p-3 flex flex-col gap-2">
                      <label className="text-[12px] font-medium text-text-1">
                        Motivo de rechazo
                      </label>
                      <select
                        value={rejectReason}
                        onChange={(e) => setRejectReason(e.target.value)}
                        className="h-8 px-2 rounded-[6px] border border-border-strong bg-surface-1 text-[12px] text-text-1"
                      >
                        <option value="No entró el dinero">
                          No entró el dinero
                        </option>
                        <option value="Captura ilegible">
                          Captura ilegible
                        </option>
                        <option value="Comprobante duplicado">
                          Comprobante duplicado
                        </option>
                        <option value="Titular no coincide">
                          Titular no coincide
                        </option>
                      </select>
                      <button
                        type="button"
                        onClick={() => {
                          onRejectReceipt(inspectedReceipt.id, rejectReason);
                          onSelectReceiptId(null);
                        }}
                        className="h-8 px-3 rounded-[6px] bg-danger text-on-danger text-[12px] font-medium"
                      >
                        Confirmar rechazo
                      </button>
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-border-subtle">
                  {inspectedReceipt.chatId ? (
                    <button
                      type="button"
                      onClick={() => {
                        onJumpToChat(inspectedReceipt.chatId!);
                        onSelectReceiptId(null);
                      }}
                      className="h-8 px-3 rounded-[6px] border border-border-strong bg-surface-2 hover:bg-surface-3 text-[12px] font-medium text-text-1 inline-flex items-center gap-1.5"
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                      <span>Ir al chat</span>
                    </button>
                  ) : (
                    <span />
                  )}

                  {inspectedReceipt.status === 'pending' ? (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setShowRejectBox((v) => !v)}
                        className="h-8 px-3 rounded-[6px] border border-danger text-danger hover:bg-danger/10 text-[12px] font-medium"
                      >
                        Rechazar
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const parsed = parseInt(editAmount, 10);
                          onApproveReceipts(
                            [inspectedReceipt.id],
                            Number.isFinite(parsed) && parsed > 0
                              ? parsed
                              : undefined
                          );
                          onSelectReceiptId(null);
                        }}
                        className="h-8 px-3.5 rounded-[6px] bg-accent hover:bg-accent/90 text-on-accent text-[12px] font-medium inline-flex items-center gap-1.5"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Confirmar y cargar</span>
                      </button>
                    </div>
                  ) : (
                    <span
                      className={`text-[12px] font-medium ${
                        inspectedReceipt.status === 'approved'
                          ? 'text-success'
                          : 'text-danger'
                      }`}
                    >
                      {inspectedReceipt.status === 'approved'
                        ? `Aprobado por ${inspectedReceipt.approvedBy || 'Agente'}`
                        : `Inválido · ${inspectedReceipt.rejectionReason || 'Rechazado'}`}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

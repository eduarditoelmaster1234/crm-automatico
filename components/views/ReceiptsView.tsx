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
  SendHorizontal,
} from 'lucide-react';
import {
  AIModelId,
  NetworkFilter,
  ReceiptItem,
  ReceiptTabStatus,
} from '@/lib/types';
import { formatMoney } from '@/lib/seed-data';

interface ReceiptsViewProps {
  receipts: ReceiptItem[];
  networkFilter: NetworkFilter;
  selectedAIModel: AIModelId;
  currency: 'ARS' | 'USD';
  usdRate: number;
  selectedReceiptId: string | null;
  onSelectReceiptId: (id: string | null) => void;
  onApproveReceipts: (
    ids: string[],
    customAmount?: number,
    sendMetaCapi?: boolean
  ) => void;
  onRejectReceipt: (id: string, reason: string) => void;
  onReanalyzeReceipt: (id: string) => void;
  onJumpToChat: (chatId: string) => void;
  onRefresh: () => void;
}

export default function ReceiptsView({
  receipts,
  networkFilter,
  selectedAIModel,
  currency,
  usdRate,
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
  const [bankFilter, setBankFilter] = useState('Todos los bancos');
  const [checkedIds, setCheckedIds] = useState<string[]>(['rec-780293']);
  const [refreshing, setRefreshing] = useState(false);

  // Audit drawer states
  const [editAmount, setEditAmount] = useState('');
  const [sendMetaPurchase, setSendMetaPurchase] = useState(true);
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
    const totalPending = pending.reduce((acc, r) => acc + (r.amount || 0), 0);
    return {
      pendingCount: pending.length,
      invalidCount: invalid.length,
      approvedCount: approved.length,
      totalPending,
    };
  }, [networkScoped]);

  const agents = useMemo(
    () => [
      'Todos los agentes',
      ...Array.from(new Set(networkScoped.map((r) => r.agentName))),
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
  }, [networkScoped, activeTab, agentFilter, bankFilter, searchQuery]);

  const activeCheckedIds = useMemo(
    () =>
      checkedIds.filter((id) => filteredReceipts.some((r) => r.id === id)),
    [checkedIds, filteredReceipts]
  );

  const allVisibleChecked =
    filteredReceipts.length > 0 &&
    filteredReceipts.every((r) => activeCheckedIds.includes(r.id));

  const inspectedReceipt = useMemo(
    () => receipts.find((r) => r.id === selectedReceiptId) || null,
    [receipts, selectedReceiptId]
  );

  const openDrawer = (rec: ReceiptItem) => {
    setEditAmount(rec.amount ? String(rec.amount) : '');
    setSendMetaPurchase(true);
    setShowRejectBox(false);
    onSelectReceiptId(rec.id);
  };

  const modelLabel =
    selectedAIModel === 'fast-ocr'
      ? 'OCR Rápido v2'
      : selectedAIModel === 'precision-vision'
        ? 'Visión Precisión'
        : 'Auditoría Pro';

  return (
    <main className="flex-1 h-screen overflow-y-auto p-6 flex flex-col gap-5">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex flex-col gap-2">
          <h1 className="font-headline text-[22px] font-semibold tracking-tight text-text-1">
            Comprobantes IA
          </h1>
          <div className="inline-flex items-center gap-2 rounded-lg border border-amethyst/30 bg-amethyst/10 px-3 py-1.5">
            <ShieldCheck className="w-4 h-4 text-amethyst shrink-0" />
            <span className="text-[12px] text-text-1">
              El lector IA extrae datos y detecta fraudes. Al confirmar la
              carga, el sistema acredita y envía el evento{' '}
              <strong className="text-amethyst font-semibold">Purchase</strong>{' '}
              a Meta Ads automáticamente.
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <div className="rounded-lg border border-white/[0.06] bg-surface-1 px-3 py-1.5 flex items-center gap-3 text-[12px] tabular-nums">
            <span className="text-gold font-medium">
              Pendientes: {counts.pendingCount}
            </span>
            <span className="text-emerald font-medium">
              Aprobados: {counts.approvedCount}
            </span>
            <span className="text-text-1 font-medium">
              Leído: {formatMoney(counts.totalPending, currency, usdRate)}
            </span>
          </div>
          <button
            type="button"
            onClick={() => {
              setRefreshing(true);
              onRefresh();
              setTimeout(() => setRefreshing(false), 350);
            }}
            className="h-8 px-3 rounded-md border border-white/[0.08] bg-surface-2 hover:bg-surface-3 text-[12px] font-medium text-text-1 flex items-center gap-1.5 transition-colors"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`}
            />
            <span>Actualizar</span>
          </button>
        </div>
      </header>

      {/* Tabs + Filtros */}
      <section className="rounded-xl border border-white/[0.06] bg-surface-1 p-3.5 flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex rounded-lg border border-white/[0.06] bg-surface-2 p-1 gap-1">
            <button
              type="button"
              onClick={() => setActiveTab('pending')}
              className={`rounded-md px-3 py-1 text-[12px] font-medium tabular-nums transition-all ${
                activeTab === 'pending'
                  ? 'gold-gradient text-on-gold font-semibold'
                  : 'text-text-2 hover:text-text-1'
              }`}
            >
              Pendientes ({counts.pendingCount})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('invalid')}
              className={`rounded-md px-3 py-1 text-[12px] font-medium tabular-nums transition-all ${
                activeTab === 'invalid'
                  ? 'gold-gradient text-on-gold font-semibold'
                  : 'text-text-2 hover:text-text-1'
              }`}
            >
              Inválidos / Alertas ({counts.invalidCount})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('approved')}
              className={`rounded-md px-3 py-1 text-[12px] font-medium tabular-nums transition-all ${
                activeTab === 'approved'
                  ? 'gold-gradient text-on-gold font-semibold'
                  : 'text-text-2 hover:text-text-1'
              }`}
            >
              Aprobados ({counts.approvedCount})
            </button>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-[12px] text-text-2 tabular-nums">
              {activeCheckedIds.length} seleccionados
            </span>
            {activeTab === 'pending' && activeCheckedIds.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  onApproveReceipts(activeCheckedIds, undefined, true);
                  setCheckedIds([]);
                }}
                className="h-7 px-3 rounded-md gold-gradient text-on-gold text-[12px] font-semibold"
              >
                Confirmar lote y enviar a Meta
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
          <div className="h-8 px-2.5 rounded-md border border-white/[0.08] bg-surface-2 flex items-center gap-2 focus-within:border-gold/50">
            <Search className="w-3.5 h-3.5 text-text-2 shrink-0" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar jugador, banco u OP-..."
              className="flex-1 bg-transparent text-[12px] text-text-1 placeholder:text-text-3 focus:outline-none min-w-0"
            />
          </div>

          <div className="relative">
            <select
              value={agentFilter}
              onChange={(e) => setAgentFilter(e.target.value)}
              className="w-full h-8 pl-2.5 pr-7 rounded-md border border-white/[0.08] bg-surface-2 text-[12px] text-text-1 appearance-none focus:outline-none focus:border-gold/50"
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
              value={bankFilter}
              onChange={(e) => setBankFilter(e.target.value)}
              className="w-full h-8 pl-2.5 pr-7 rounded-md border border-white/[0.08] bg-surface-2 text-[12px] text-text-1 appearance-none focus:outline-none focus:border-gold/50"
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
      <div className="w-full overflow-x-auto rounded-xl border border-white/[0.06] bg-surface-1">
        <table className="w-full border-collapse text-left">
          <thead className="border-b border-white/[0.06] bg-surface-2">
            <tr>
              <th scope="col" className="w-10 px-3 py-2.5">
                <input
                  type="checkbox"
                  checked={allVisibleChecked}
                  onChange={() =>
                    setCheckedIds(
                      allVisibleChecked
                        ? []
                        : filteredReceipts.map((r) => r.id)
                    )
                  }
                  aria-label="Seleccionar todos"
                  className="rounded border-white/20 bg-surface-1 text-gold focus:ring-gold"
                />
              </th>
              <th scope="col" className="px-3 py-2.5 text-[11px] font-medium text-text-2 uppercase">
                Jugador · Resumen IA
              </th>
              <th scope="col" className="px-3 py-2.5 text-[11px] font-medium text-text-2 uppercase">
                Cajero
              </th>
              <th scope="col" className="px-3 py-2.5 text-right text-[11px] font-medium text-text-2 uppercase">
                Monto
              </th>
              <th scope="col" className="px-3 py-2.5 text-[11px] font-medium text-text-2 uppercase">
                Banco · Operación
              </th>
              <th scope="col" className="px-3 py-2.5 text-[11px] font-medium text-text-2 uppercase">
                Alertas
              </th>
              <th scope="col" className="px-3 py-2.5 text-[11px] font-medium text-text-2 uppercase">
                Meta CAPI
              </th>
              <th scope="col" className="px-3 py-2.5 text-[11px] font-medium text-text-2 uppercase">
                Espera
              </th>
              <th scope="col" className="px-3 py-2.5 text-right text-[11px] font-medium text-text-2 uppercase">
                Acciones
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/[0.05]">
            {filteredReceipts.length === 0 ? (
              <tr>
                <td colSpan={9} className="px-4 py-10 text-center text-[13px] text-text-2">
                  No hay comprobantes en esta pestaña.
                </td>
              </tr>
            ) : (
              filteredReceipts.map((rec) => {
                const isChecked = activeCheckedIds.includes(rec.id);
                return (
                  <tr
                    key={rec.id}
                    className={`transition-colors ${
                      isChecked ? 'bg-surface-2' : 'hover:bg-surface-2/60'
                    }`}
                  >
                    <td className="px-3 py-3">
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() =>
                          setCheckedIds((prev) =>
                            prev.includes(rec.id)
                              ? prev.filter((x) => x !== rec.id)
                              : [...prev, rec.id]
                          )
                        }
                        className="rounded border-white/20 bg-surface-1 text-gold focus:ring-gold"
                      />
                    </td>
                    <td className="px-3 py-3">
                      <div className="flex items-center gap-2">
                        <span className="text-[13px] font-medium text-text-1">
                          {rec.clientName}
                        </span>
                        <span className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 bg-amethyst/15 border border-amethyst/30 text-[10px] font-medium text-amethyst">
                          <Sparkles className="w-2.5 h-2.5" />
                          IA {rec.confidence}%
                        </span>
                      </div>
                      <p className="text-[12px] text-text-2 mt-0.5">
                        {rec.summaryAI}
                      </p>
                    </td>
                    <td className="px-3 py-3 text-[12px] text-text-2 whitespace-nowrap">
                      {rec.agentName}
                    </td>
                    <td className="px-3 py-3 text-right">
                      <span
                        className={`text-[13px] font-semibold tabular-nums whitespace-nowrap ${
                          rec.amount === null ? 'text-ruby' : 'text-gold'
                        }`}
                      >
                        {rec.amount !== null
                          ? formatMoney(rec.amount, currency, usdRate)
                          : rec.amountDisplay}
                      </span>
                    </td>
                    <td className="px-3 py-3">
                      <p className="text-[12px] text-text-1 whitespace-nowrap">
                        {rec.bank}
                      </p>
                      <p className="font-mono text-[11px] text-text-2">
                        {rec.operationId}
                      </p>
                    </td>
                    <td className="px-3 py-3">
                      {rec.warnings.length === 0 ? (
                        <span className="text-[12px] text-emerald">
                          Limpio
                        </span>
                      ) : (
                        <div className="flex flex-wrap gap-1">
                          {rec.warnings.map((w) => (
                            <span
                              key={w.label}
                              className={`rounded border px-1.5 py-0.5 text-[11px] font-medium whitespace-nowrap ${
                                w.tone === 'ruby'
                                  ? 'border-ruby/40 bg-ruby/10 text-ruby'
                                  : 'border-amber/40 bg-amber/10 text-amber'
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
                        className={`inline-flex items-center gap-1 rounded px-2 py-0.5 text-[11px] font-medium whitespace-nowrap ${
                          rec.metaCapiStatus === 'Enviado ✓'
                            ? 'bg-amethyst/15 border border-amethyst/30 text-amethyst'
                            : rec.metaCapiStatus === 'En espera'
                              ? 'bg-surface-3 text-text-2 border border-white/[0.06]'
                              : 'bg-surface-3 text-text-3'
                        }`}
                      >
                        {rec.metaCapiStatus}
                      </span>
                    </td>
                    <td className="px-3 py-3">
                      <span
                        className={`rounded px-2 py-0.5 text-[11px] font-medium tabular-nums whitespace-nowrap ${
                          rec.waitUrgent
                            ? 'bg-ruby/15 text-ruby'
                            : 'bg-surface-3 text-text-2'
                        }`}
                      >
                        {rec.waitLabel}
                      </span>
                    </td>
                    <td className="px-3 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => openDrawer(rec)}
                        className="rounded-md border border-gold/25 bg-surface-2 hover:bg-surface-3 hover:border-gold px-2.5 py-1 text-[12px] font-medium text-gold transition-colors whitespace-nowrap"
                      >
                        Auditar / Ver
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Drawer lateral dividido para Auditoría IA + Meta CAPI */}
      {inspectedReceipt && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex justify-end"
          onClick={() => onSelectReceiptId(null)}
        >
          <div
            className="w-full max-w-3xl h-full border-l border-white/[0.1] bg-surface-2 flex flex-col shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 border-b border-white/[0.06] flex items-center justify-between shrink-0">
              <div>
                <div className="flex items-center gap-2.5">
                  <h3 className="font-headline text-[17px] font-semibold text-text-1">
                    Auditoría de comprobante
                  </h3>
                  <span className="font-mono text-[12px] text-gold">
                    {inspectedReceipt.operationId}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded px-2 py-0.5 bg-amethyst/15 border border-amethyst/30 font-mono text-[11px] text-amethyst">
                    <Sparkles className="w-3 h-3" />
                    {modelLabel} · {inspectedReceipt.confidence}%
                  </span>
                </div>
                <p className="text-[12px] text-text-2 mt-0.5">
                  {inspectedReceipt.clientName} · {inspectedReceipt.lineName}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onSelectReceiptId(null)}
                className="h-8 w-8 rounded-md hover:bg-surface-3 flex items-center justify-center text-text-2"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Izquierda: Comprobante visual */}
              <div className="rounded-xl border border-white/[0.08] bg-surface-1 p-5 flex flex-col justify-between gap-4">
                <div>
                  <div className="flex items-center justify-between border-b border-white/[0.06] pb-3">
                    <span className="font-headline text-[15px] font-semibold text-text-1">
                      {inspectedReceipt.bank}
                    </span>
                    <span className="font-mono text-[11px] text-text-3">
                      Comprobante Transferencia
                    </span>
                  </div>

                  <div className="py-6 text-center border-b border-white/[0.06]">
                    <p className="text-[11px] uppercase tracking-wider text-text-3">
                      Importe detectado
                    </p>
                    <p
                      className={`font-kpi text-[32px] font-semibold tabular-nums mt-1 ${
                        inspectedReceipt.amount === null
                          ? 'text-ruby'
                          : 'text-gold'
                      }`}
                    >
                      {inspectedReceipt.amount !== null
                        ? formatMoney(
                            inspectedReceipt.amount,
                            currency,
                            usdRate
                          )
                        : inspectedReceipt.amountDisplay}
                    </p>
                  </div>

                  <div className="mt-4 flex flex-col gap-2.5 text-[12px]">
                    <div className="flex justify-between">
                      <span className="text-text-2">Titular origen</span>
                      <span className="text-text-1 font-medium text-right">
                        {inspectedReceipt.holderName}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-text-2">Alias destino</span>
                      <span className="font-mono text-[11px] text-emerald">
                        {inspectedReceipt.destinationAlias}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-text-2">Fecha y hora</span>
                      <span className="font-mono text-[11px] text-text-1">
                        {inspectedReceipt.extractedDate}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-text-2">Código operación</span>
                      <span className="font-mono text-[11px] text-text-1">
                        {inspectedReceipt.operationId}
                      </span>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onReanalyzeReceipt(inspectedReceipt.id)}
                  className="h-9 px-3 rounded-md border border-amethyst/35 bg-amethyst/10 hover:bg-amethyst/20 text-[12px] font-medium text-amethyst inline-flex items-center justify-center gap-2 transition-colors"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Re-analizar con {modelLabel}</span>
                </button>
              </div>

              {/* Derecha: Campos IA + Decisión */}
              <div className="flex flex-col justify-between gap-4">
                <div className="flex flex-col gap-3.5">
                  <div className="rounded-lg border border-white/[0.06] bg-surface-1 p-3.5">
                    <p className="text-[11px] font-medium uppercase tracking-wider text-text-3 mb-1">
                      Diagnóstico del lector IA
                    </p>
                    <p className="text-[13px] text-text-1 leading-relaxed">
                      {inspectedReceipt.summaryAI}
                    </p>
                  </div>

                  {inspectedReceipt.warnings.length > 0 && (
                    <div className="rounded-lg border border-ruby/35 bg-ruby/10 p-3.5 flex flex-col gap-2">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-ruby flex items-center gap-1.5">
                        <AlertTriangle className="w-3.5 h-3.5" />
                        Alertas de fraude / lectura
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {inspectedReceipt.warnings.map((w) => (
                          <span
                            key={w.label}
                            className={`rounded border px-2 py-0.5 text-[11px] font-medium ${
                              w.tone === 'ruby'
                                ? 'border-ruby/40 bg-surface-2 text-ruby'
                                : 'border-amber/40 bg-surface-2 text-amber'
                            }`}
                          >
                            {w.label}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {inspectedReceipt.status === 'pending' && (
                    <>
                      <div>
                        <label className="block text-[12px] font-medium text-text-2 mb-1.5">
                          Monto verificado a acreditar (ARS)
                        </label>
                        <input
                          type="number"
                          value={editAmount}
                          onChange={(e) => setEditAmount(e.target.value)}
                          placeholder="Ej: 45000"
                          className="w-full h-9 px-3 rounded-md border border-white/[0.1] bg-surface-3 text-[14px] font-semibold text-gold tabular-nums focus:outline-none focus:border-gold"
                        />
                      </div>

                      <label className="rounded-lg border border-amethyst/30 bg-amethyst/10 p-3 flex items-start gap-2.5 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={sendMetaPurchase}
                          onChange={(e) =>
                            setSendMetaPurchase(e.target.checked)
                          }
                          className="mt-0.5 rounded border-amethyst bg-surface-1 text-amethyst focus:ring-amethyst"
                        />
                        <div className="text-[12px]">
                          <p className="font-medium text-text-1 flex items-center gap-1.5">
                            <SendHorizontal className="w-3.5 h-3.5 text-amethyst" />
                            Disparar Purchase a Meta CAPI al confirmar
                          </p>
                          <p className="text-[11px] text-text-2 mt-0.5">
                            Atribuye la conversión a la campaña de origen.
                          </p>
                        </div>
                      </label>
                    </>
                  )}

                  {showRejectBox && inspectedReceipt.status === 'pending' && (
                    <div className="rounded-lg border border-ruby/40 bg-surface-1 p-3 flex flex-col gap-2">
                      <label className="text-[12px] font-medium text-text-1">
                        Motivo del rechazo
                      </label>
                      <select
                        value={rejectReason}
                        onChange={(e) => setRejectReason(e.target.value)}
                        className="h-8 px-2.5 rounded-md border border-white/[0.1] bg-surface-3 text-[12px] text-text-1"
                      >
                        <option value="No entró el dinero">
                          No entró el dinero
                        </option>
                        <option value="Comprobante duplicado">
                          Comprobante duplicado
                        </option>
                        <option value="Captura ilegible">
                          Captura ilegible
                        </option>
                        <option value="Destino distinto">
                          Destino distinto
                        </option>
                      </select>
                      <button
                        type="button"
                        onClick={() => {
                          onRejectReceipt(inspectedReceipt.id, rejectReason);
                          onSelectReceiptId(null);
                        }}
                        className="h-8 px-3 rounded-md bg-ruby text-on-ruby text-[12px] font-semibold"
                      >
                        Confirmar rechazo
                      </button>
                    </div>
                  )}
                </div>

                <div className="flex flex-col gap-2 pt-4 border-t border-white/[0.06]">
                  {inspectedReceipt.status === 'pending' ? (
                    <div className="grid grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        onClick={() => setShowRejectBox((v) => !v)}
                        className="h-10 px-4 rounded-md border border-ruby/50 bg-ruby/10 hover:bg-ruby/20 text-ruby text-[13px] font-semibold transition-colors"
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
                              : undefined,
                            sendMetaPurchase
                          );
                          onSelectReceiptId(null);
                        }}
                        className="h-10 px-4 rounded-md gold-gradient text-on-gold text-[13px] font-semibold inline-flex items-center justify-center gap-1.5"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Confirmar y enviar a Meta</span>
                      </button>
                    </div>
                  ) : (
                    <div className="rounded-lg border border-white/[0.06] bg-surface-1 p-3 flex items-center justify-between text-[12px]">
                      <span
                        className={
                          inspectedReceipt.status === 'approved'
                            ? 'text-emerald font-medium'
                            : 'text-ruby font-medium'
                        }
                      >
                        {inspectedReceipt.status === 'approved'
                          ? `Aprobado por ${inspectedReceipt.approvedBy || 'Cajero'}`
                          : `Rechazado · ${inspectedReceipt.rejectionReason}`}
                      </span>
                      {inspectedReceipt.metaEventId && (
                        <span className="font-mono text-[11px] text-amethyst">
                          {inspectedReceipt.metaEventId}
                        </span>
                      )}
                    </div>
                  )}

                  {inspectedReceipt.chatId && (
                    <button
                      type="button"
                      onClick={() => {
                        onJumpToChat(inspectedReceipt.chatId!);
                        onSelectReceiptId(null);
                      }}
                      className="h-8 px-3 rounded-md border border-white/[0.08] bg-surface-3 hover:border-gold/30 text-[12px] font-medium text-text-1 inline-flex items-center justify-center gap-1.5"
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                      <span>Ir al chat del jugador</span>
                    </button>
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

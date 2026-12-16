'use client';

import React, { useState, useMemo } from 'react';
import {
  Smartphone,
  Plus,
  RefreshCw,
  AlertTriangle,
  Pause,
  Play,
  ArrowLeftRight,
  Clock,
  PowerOff,
  RotateCcw,
  X,
  QrCode,
  Cloud,
} from 'lucide-react';
import { LineProvider, NetworkFilter, WhatsAppLine } from '@/lib/types';

interface LinesViewProps {
  lines: WhatsAppLine[];
  networkFilter: NetworkFilter;
  availableDays: number;
  rotationMode: string;
  onExtendLine: (id: string, days: number) => void;
  onRedirectLine: (id: string, weight: number, targetLineId?: string) => void;
  onTogglePauseLine: (id: string) => void;
  onReregisterLine: (id: string) => void;
  onToggleArchiveLine: (id: string) => void;
  onDistributeDays: (daysPerLine: number) => void;
  onAddLine: (
    name: string,
    phone: string,
    network: 'Red Principal' | 'VIP Norte',
    provider: LineProvider
  ) => void;
  onRefreshLines: () => void;
}

export default function LinesView({
  lines,
  networkFilter,
  availableDays,
  rotationMode,
  onExtendLine,
  onRedirectLine,
  onTogglePauseLine,
  onReregisterLine,
  onToggleArchiveLine,
  onDistributeDays,
  onAddLine,
  onRefreshLines,
}: LinesViewProps) {
  const [tab, setTab] = useState<'active' | 'archived'>('active');
  const [refreshing, setRefreshing] = useState(false);

  // Add line modal (2 tabs: QR propio Evolution API | Meta Cloud API)
  const [connectOpen, setConnectOpen] = useState(false);
  const [connectTab, setConnectTab] = useState<'qr' | 'meta'>('qr');
  const [newName, setNewName] = useState('');
  const [newPhone, setNewPhone] = useState('+54 9 11 ');
  const [newNetwork, setNewNetwork] = useState<'Red Principal' | 'VIP Norte'>(
    'Red Principal'
  );
  const [metaPhoneId, setMetaPhoneId] = useState('448912004821903');

  // Extend line modal
  const [extendTarget, setExtendTarget] = useState<WhatsAppLine | null>(null);
  const [extendDays, setExtendDays] = useState('6');

  // Redirect traffic modal
  const [redirectTarget, setRedirectTarget] = useState<WhatsAppLine | null>(
    null
  );
  const [redirectWeight, setRedirectWeight] = useState('50');
  const [redirectFallbackId, setRedirectFallbackId] = useState('');

  // Distribute days modal
  const [distributeOpen, setDistributeOpen] = useState(false);
  const [distributePerLine, setDistributePerLine] = useState('3');

  const scopedLines = useMemo(() => {
    return lines.filter((l) => {
      if (networkFilter !== 'all' && l.network !== networkFilter) return false;
      return tab === 'active' ? !l.archived : l.archived;
    });
  }, [lines, networkFilter, tab]);

  const activeLines = useMemo(
    () => lines.filter((l) => !l.archived),
    [lines]
  );

  const archivedCount = useMemo(
    () =>
      lines.filter(
        (l) =>
          l.archived &&
          (networkFilter === 'all' || l.network === networkFilter)
      ).length,
    [lines, networkFilter]
  );

  const handleCreateLine = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newPhone.trim()) return;
    const provider: LineProvider =
      connectTab === 'qr' ? 'Evolution API / QR propio' : 'Meta Cloud API';
    onAddLine(newName.trim(), newPhone.trim(), newNetwork, provider);
    setNewName('');
    setNewPhone('+54 9 11 ');
    setConnectOpen(false);
  };

  const qrMatrix = [
    1, 1, 1, 0, 1, 0, 1, 1, 1,
    1, 0, 1, 1, 0, 1, 1, 0, 1,
    1, 1, 1, 0, 1, 0, 1, 1, 1,
    0, 1, 0, 1, 1, 1, 0, 1, 0,
    1, 0, 1, 1, 0, 1, 1, 0, 1,
    0, 1, 1, 0, 1, 0, 0, 1, 1,
    1, 1, 1, 0, 1, 1, 1, 0, 1,
    1, 0, 1, 1, 0, 0, 1, 1, 0,
    1, 1, 1, 0, 1, 1, 0, 1, 1,
  ];

  return (
    <main className="flex-1 h-screen overflow-y-auto p-6 flex flex-col gap-5">
      {/* Header */}
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-headline text-[22px] font-semibold tracking-tight text-text-1">
            Líneas propias
          </h1>
          <p className="text-[13px] text-text-2 mt-0.5">
            1 día disponible mantiene 1 línea activa por 24 horas · Rotación:{' '}
            <span className="text-gold font-medium">{rotationMode}</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="h-8 px-3 rounded-lg border border-gold/25 bg-surface-1 flex items-center gap-2 text-[12px]">
            <span className="text-text-2">Saldo:</span>
            <span className="font-headline font-semibold text-gold tabular-nums">
              {availableDays} días
            </span>
          </div>

          <button
            type="button"
            onClick={() => {
              setRefreshing(true);
              onRefreshLines();
              setTimeout(() => setRefreshing(false), 400);
            }}
            className="h-8 w-8 rounded-lg border border-white/[0.08] bg-surface-1 hover:bg-surface-2 flex items-center justify-center text-text-2 hover:text-text-1 transition-colors"
            title="Sincronizar estado"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`}
            />
          </button>

          <button
            type="button"
            onClick={() => setDistributeOpen(true)}
            className="h-8 px-3 rounded-lg border border-white/[0.08] bg-surface-1 hover:bg-surface-2 text-[12px] font-medium text-text-1 transition-colors"
          >
            Distribuir días
          </button>

          <button
            type="button"
            onClick={() => setConnectOpen(true)}
            className="h-8 px-3.5 rounded-lg gold-gradient text-on-gold text-[12px] font-semibold inline-flex items-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" />
            Conectar línea
          </button>
        </div>
      </header>

      {/* Tabs Activas / Archivadas */}
      <div className="flex items-center justify-between gap-3">
        <div className="inline-flex rounded-lg border border-white/[0.06] bg-surface-1 p-1 gap-1">
          <button
            type="button"
            onClick={() => setTab('active')}
            className={`rounded-md px-3 py-1 text-[12px] font-medium transition-all ${
              tab === 'active'
                ? 'gold-gradient text-on-gold font-semibold'
                : 'text-text-2 hover:text-text-1'
            }`}
          >
            Líneas activas ({activeLines.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('archived')}
            className={`rounded-md px-3 py-1 text-[12px] font-medium transition-all ${
              tab === 'archived'
                ? 'gold-gradient text-on-gold font-semibold'
                : 'text-text-2 hover:text-text-1'
            }`}
          >
            Desactivadas ({archivedCount})
          </button>
        </div>
      </div>

      {/* Lista de líneas */}
      <div className="flex flex-col gap-3">
        {scopedLines.length === 0 ? (
          <div className="rounded-xl border border-white/[0.06] bg-surface-1 p-10 text-center text-[13px] text-text-2">
            No hay líneas en esta pestaña para la red seleccionada.
          </div>
        ) : (
          scopedLines.map((line) => {
            const isHealthy = line.status === 'Activa';
            const isProblem = line.status === 'Con problemas';
            const usagePct = line.dailyLimit
              ? Math.min(100, Math.round((line.dailySent / line.dailyLimit) * 100))
              : 0;

            return (
              <section
                key={line.id}
                className={`rounded-xl border bg-surface-1 p-4 flex flex-col gap-3.5 transition-colors ${
                  isProblem
                    ? 'border-ruby/35'
                    : isHealthy
                      ? 'border-white/[0.06] hover:border-gold/20'
                      : 'border-white/[0.06]'
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="flex items-start gap-3 min-w-0">
                    <div
                      className={`w-1 self-stretch rounded-full shrink-0 ${
                        isHealthy
                          ? 'bg-emerald'
                          : isProblem
                            ? 'bg-ruby'
                            : 'bg-text-3'
                      }`}
                    />
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span className="font-headline text-[16px] font-semibold text-text-1 tabular-nums">
                          {line.name}
                        </span>
                        <span className="rounded bg-surface-2 border border-white/[0.06] px-2 py-0.5 text-[11px] font-medium text-gold">
                          {line.network}
                        </span>
                        <span className="rounded bg-surface-2 border border-white/[0.06] px-2 py-0.5 font-mono text-[10px] text-text-2">
                          {line.provider}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-3 mt-1 text-[12px] text-text-2 tabular-nums">
                        <span>{line.phone}</span>
                        <span className="text-text-3">·</span>
                        <span>Vence {line.expiresAt}</span>
                        <span className="text-text-3">·</span>
                        <span>Peso rotación: {line.trafficWeight}%</span>
                        <span className="text-text-3">·</span>
                        <span>Calidad Meta: {line.quality}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5 shrink-0">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-[11px] font-semibold tabular-nums ${
                        isHealthy
                          ? 'border-emerald/35 bg-emerald/15 text-emerald'
                          : isProblem
                            ? 'border-ruby/35 bg-ruby/15 text-ruby'
                            : 'border-white/[0.1] bg-surface-2 text-text-2'
                      }`}
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          isHealthy
                            ? 'bg-emerald animate-pulse'
                            : isProblem
                              ? 'bg-ruby animate-pulse'
                              : 'bg-text-3'
                        }`}
                      />
                      {line.status} · {line.daysRemaining}d
                    </span>
                  </div>
                </div>

                {/* Alerta de caída si existe */}
                {line.issueMessage && (
                  <div className="rounded-lg border border-ruby/35 bg-ruby/10 px-3.5 py-2.5 flex items-start gap-2.5 text-[12px] text-ruby">
                    <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{line.issueMessage}</span>
                  </div>
                )}

                {/* Barra de límite diario + Acciones */}
                <div className="pt-2 border-t border-white/[0.05] flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[11px] font-medium ${
                        isHealthy
                          ? 'bg-emerald/10 text-emerald border border-emerald/25'
                          : isProblem
                            ? 'bg-ruby/10 text-ruby border border-ruby/25'
                            : 'bg-surface-2 text-text-2 border border-white/[0.06]'
                      }`}
                    >
                      <Smartphone className="w-3 h-3" />
                      {isHealthy
                        ? 'WhatsApp conectado'
                        : isProblem
                          ? 'Requiere re-registro'
                          : 'Línea pausada'}
                    </span>

                    <button
                      type="button"
                      onClick={() => {
                        setExtendTarget(line);
                        setExtendDays('6');
                      }}
                      className="h-7 px-2.5 rounded-md border border-white/[0.08] bg-surface-2 hover:border-gold/30 hover:text-gold text-[11px] font-medium text-text-1 inline-flex items-center gap-1 transition-colors"
                    >
                      <Clock className="w-3 h-3" />
                      Extender
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setRedirectTarget(line);
                        setRedirectWeight(String(line.trafficWeight));
                        setRedirectFallbackId(
                          activeLines.find((a) => a.id !== line.id)?.id || ''
                        );
                      }}
                      className="h-7 px-2.5 rounded-md border border-gold/25 bg-gold/10 hover:bg-gold/20 text-[11px] font-medium text-gold inline-flex items-center gap-1 transition-colors"
                    >
                      <ArrowLeftRight className="w-3 h-3" />
                      Redirigir tráfico
                    </button>

                    {isProblem ? (
                      <button
                        type="button"
                        onClick={() => onReregisterLine(line.id)}
                        className="h-7 px-2.5 rounded-md border border-ruby/40 bg-ruby/15 hover:bg-ruby/25 text-[11px] font-semibold text-ruby inline-flex items-center gap-1"
                      >
                        <RotateCcw className="w-3 h-3" />
                        Re-registrar
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onTogglePauseLine(line.id)}
                        className="h-7 px-2.5 rounded-md border border-white/[0.08] bg-surface-2 hover:bg-surface-3 text-[11px] font-medium text-text-2 hover:text-text-1 inline-flex items-center gap-1"
                      >
                        {line.status === 'Pausada' ? (
                          <>
                            <Play className="w-3 h-3 text-emerald" />
                            Reanudar
                          </>
                        ) : (
                          <>
                            <Pause className="w-3 h-3" />
                            Pausar
                          </>
                        )}
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => onToggleArchiveLine(line.id)}
                      className="h-7 px-2.5 rounded-md border border-white/[0.08] bg-surface-2 hover:border-ruby/30 hover:text-ruby text-[11px] font-medium text-text-3 inline-flex items-center gap-1 transition-colors"
                    >
                      <PowerOff className="w-3 h-3" />
                      {line.archived ? 'Reactivar' : 'Desactivar'}
                    </button>
                  </div>

                  {/* Uso diario */}
                  <div className="flex items-center gap-2.5 text-[11px] tabular-nums">
                    <span className="text-text-2">
                      Envíos hoy:{' '}
                      <strong className="text-text-1">
                        {line.dailySent} / {line.dailyLimit ?? '∞'}
                      </strong>
                    </span>
                    <div className="w-24 h-1.5 rounded-full bg-surface-2 overflow-hidden">
                      <div
                        className={`h-full rounded-full ${
                          usagePct >= 80
                            ? 'bg-ruby'
                            : usagePct >= 50
                              ? 'bg-gold'
                              : 'bg-emerald'
                        }`}
                        style={{ width: `${usagePct}%` }}
                      />
                    </div>
                  </div>
                </div>
              </section>
            );
          })
        )}
      </div>

      {/* Modal Conectar Línea (2 tabs: QR Propio Evolution API | Meta Cloud API) */}
      {connectOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setConnectOpen(false)}
        >
          <div
            className="w-full max-w-lg rounded-2xl border border-white/[0.1] bg-surface-2 shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 border-b border-white/[0.06] flex items-center justify-between">
              <div>
                <h2 className="font-headline text-[17px] font-semibold text-text-1">
                  Conectar nueva línea propia
                </h2>
                <p className="text-[12px] text-text-2 mt-0.5">
                  Elegí vinculación por QR propio (Evolution API) o Meta Cloud
                  API oficial.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setConnectOpen(false)}
                className="h-8 w-8 rounded-md hover:bg-surface-3 flex items-center justify-center text-text-2"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateLine} className="p-6 flex flex-col gap-4">
              <div className="grid grid-cols-2 rounded-lg border border-white/[0.06] bg-surface-1 p-1 gap-1">
                <button
                  type="button"
                  onClick={() => setConnectTab('qr')}
                  className={`h-8 rounded-md text-[12px] font-medium inline-flex items-center justify-center gap-1.5 transition-all ${
                    connectTab === 'qr'
                      ? 'gold-gradient text-on-gold font-semibold'
                      : 'text-text-2 hover:text-text-1'
                  }`}
                >
                  <QrCode className="w-3.5 h-3.5" />
                  QR propio (Evolution API)
                </button>
                <button
                  type="button"
                  onClick={() => setConnectTab('meta')}
                  className={`h-8 rounded-md text-[12px] font-medium inline-flex items-center justify-center gap-1.5 transition-all ${
                    connectTab === 'meta'
                      ? 'gold-gradient text-on-gold font-semibold'
                      : 'text-text-2 hover:text-text-1'
                  }`}
                >
                  <Cloud className="w-3.5 h-3.5" />
                  Meta Cloud API
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[12px] font-medium text-text-2 mb-1">
                    Alias de la sala
                  </label>
                  <input
                    type="text"
                    required
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder="Ej: Sala 03 VIP"
                    className="w-full h-9 px-3 rounded-lg border border-white/[0.08] bg-surface-1 text-[13px] text-text-1 focus:outline-none focus:border-gold"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-medium text-text-2 mb-1">
                    Red operativa
                  </label>
                  <select
                    value={newNetwork}
                    onChange={(e) =>
                      setNewNetwork(
                        e.target.value as 'Red Principal' | 'VIP Norte'
                      )
                    }
                    className="w-full h-9 px-2.5 rounded-lg border border-white/[0.08] bg-surface-1 text-[13px] text-text-1 focus:outline-none focus:border-gold"
                  >
                    <option value="Red Principal">Red Principal</option>
                    <option value="VIP Norte">VIP Norte</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[12px] font-medium text-text-2 mb-1">
                  Número de WhatsApp
                </label>
                <input
                  type="text"
                  required
                  value={newPhone}
                  onChange={(e) => setNewPhone(e.target.value)}
                  className="w-full h-9 px-3 rounded-lg border border-white/[0.08] bg-surface-1 text-[13px] text-text-1 tabular-nums focus:outline-none focus:border-gold"
                />
              </div>

              {connectTab === 'qr' ? (
                <div className="rounded-xl border border-white/[0.08] bg-surface-1 p-4 flex items-center gap-4">
                  <div className="p-2.5 rounded-lg bg-white shrink-0">
                    <div className="grid grid-cols-9 gap-0.5 w-[90px] h-[90px]">
                      {qrMatrix.map((cell, idx) => (
                        <div
                          key={idx}
                          className={cell === 1 ? 'bg-[#06070B]' : 'bg-white'}
                        />
                      ))}
                    </div>
                  </div>
                  <div className="text-[12px] text-text-2 flex flex-col gap-1">
                    <p className="font-semibold text-text-1">
                      Instancia Evolution lista para escanear
                    </p>
                    <p>
                      Abrí WhatsApp → Dispositivos vinculados → Escaneá este QR
                      para activar la rotación inmediata.
                    </p>
                    <span className="font-mono text-[10px] text-emerald mt-1">
                      ● Socket Evolution API v2 conectado
                    </span>
                  </div>
                </div>
              ) : (
                <div>
                  <label className="block text-[12px] font-medium text-text-2 mb-1">
                    Phone Number ID (Meta Developers)
                  </label>
                  <input
                    type="text"
                    value={metaPhoneId}
                    onChange={(e) => setMetaPhoneId(e.target.value)}
                    className="w-full h-9 px-3 rounded-lg border border-white/[0.08] bg-surface-1 font-mono text-[12px] text-text-1 focus:outline-none focus:border-gold"
                  />
                </div>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setConnectOpen(false)}
                  className="h-9 px-4 rounded-lg border border-white/[0.08] bg-surface-3 text-[12px] font-medium text-text-1"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="h-9 px-4 rounded-lg gold-gradient text-on-gold text-[12px] font-semibold"
                >
                  Activar y agregar a rotación
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Extender línea */}
      {extendTarget && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setExtendTarget(null)}
        >
          <div
            className="w-full max-w-sm rounded-2xl border border-white/[0.1] bg-surface-2 p-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="font-headline text-[16px] font-semibold text-text-1">
              Extender vigencia de línea
            </h3>
            <p className="text-[12px] text-text-2 mt-1">
              {extendTarget.name} · Saldo disponible: {availableDays} días
            </p>
            <div className="mt-4">
              <label className="block text-[12px] font-medium text-text-2 mb-1.5">
                Días a asignar
              </label>
              <input
                type="number"
                min={1}
                max={Math.max(1, availableDays)}
                value={extendDays}
                onChange={(e) => setExtendDays(e.target.value)}
                className="w-full h-9 px-3 rounded-lg border border-white/[0.1] bg-surface-1 text-[14px] font-semibold text-gold tabular-nums focus:outline-none focus:border-gold"
              />
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setExtendTarget(null)}
                className="h-8 px-3 rounded-lg border border-white/[0.08] bg-surface-3 text-[12px] text-text-1"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => {
                  const d = parseInt(extendDays, 10);
                  if (d > 0) {
                    onExtendLine(extendTarget.id, d);
                    setExtendTarget(null);
                  }
                }}
                className="h-8 px-3.5 rounded-lg gold-gradient text-on-gold text-[12px] font-semibold"
              >
                Confirmar extensión
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Redirigir tráfico / peso rotación */}
      {redirectTarget && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setRedirectTarget(null)}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-white/[0.1] bg-surface-2 p-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="font-headline text-[16px] font-semibold text-text-1">
              Rotación y desvío de tráfico
            </h3>
            <p className="text-[12px] text-text-2 mt-1">
              {redirectTarget.name}
            </p>
            <div className="mt-4 flex flex-col gap-3">
              <div>
                <label className="block text-[12px] font-medium text-text-2 mb-1">
                  Peso de tráfico entrante (%)
                </label>
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={redirectWeight}
                  onChange={(e) => setRedirectWeight(e.target.value)}
                  className="w-full h-9 px-3 rounded-lg border border-white/[0.1] bg-surface-1 text-[13px] text-gold tabular-nums focus:outline-none focus:border-gold"
                />
              </div>
              <div>
                <label className="block text-[12px] font-medium text-text-2 mb-1">
                  Desviar excedente hacia línea de respaldo
                </label>
                <select
                  value={redirectFallbackId}
                  onChange={(e) => setRedirectFallbackId(e.target.value)}
                  className="w-full h-9 px-2.5 rounded-lg border border-white/[0.1] bg-surface-1 text-[12px] text-text-1"
                >
                  <option value="">Mantener rotación automática</option>
                  {activeLines
                    .filter((a) => a.id !== redirectTarget.id)
                    .map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.name}
                      </option>
                    ))}
                </select>
              </div>
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setRedirectTarget(null)}
                className="h-8 px-3 rounded-lg border border-white/[0.08] bg-surface-3 text-[12px] text-text-1"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => {
                  const w = Math.max(
                    0,
                    Math.min(100, parseInt(redirectWeight, 10) || 0)
                  );
                  onRedirectLine(
                    redirectTarget.id,
                    w,
                    redirectFallbackId || undefined
                  );
                  setRedirectTarget(null);
                }}
                className="h-8 px-3.5 rounded-lg gold-gradient text-on-gold text-[12px] font-semibold"
              >
                Aplicar rotación
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Distribuir días */}
      {distributeOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setDistributeOpen(false)}
        >
          <div
            className="w-full max-w-sm rounded-2xl border border-white/[0.1] bg-surface-2 p-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="font-headline text-[16px] font-semibold text-text-1">
              Distribuir días entre líneas activas
            </h3>
            <p className="text-[12px] text-text-2 mt-1">
              Saldo actual: {availableDays} días · {activeLines.length} líneas
              activas.
            </p>
            <div className="mt-4">
              <label className="block text-[12px] font-medium text-text-2 mb-1">
                Días a sumar por línea
              </label>
              <input
                type="number"
                min={1}
                value={distributePerLine}
                onChange={(e) => setDistributePerLine(e.target.value)}
                className="w-full h-9 px-3 rounded-lg border border-white/[0.1] bg-surface-1 text-[13px] text-gold tabular-nums focus:outline-none focus:border-gold"
              />
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDistributeOpen(false)}
                className="h-8 px-3 rounded-lg border border-white/[0.08] bg-surface-3 text-[12px] text-text-1"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => {
                  const n = parseInt(distributePerLine, 10) || 0;
                  if (n > 0) {
                    onDistributeDays(n);
                    setDistributeOpen(false);
                  }
                }}
                className="h-8 px-3.5 rounded-lg gold-gradient text-on-gold text-[12px] font-semibold"
              >
                Distribuir
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

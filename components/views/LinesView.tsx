'use client';

import React, { useState, useMemo } from 'react';
import { X, QrCode, RefreshCw, CheckCircle2 } from 'lucide-react';
import { NetworkFilter, WhatsAppLine } from '@/lib/types';

interface LinesViewProps {
  lines: WhatsAppLine[];
  networkFilter: NetworkFilter;
  webhookVerifiedAt: string | null;
  onRefreshLines: () => void;
  onReconnectLine: (id: string) => void;
  onReregisterLine: (id: string) => void;
  onToggleArchiveLine: (id: string) => void;
  onAddLine: (
    name: string,
    phone: string,
    network: 'Red principal' | 'Z1',
    provider: 'Zernio' | 'Meta' | 'Evolution'
  ) => void;
  onVerifyWebhook: () => void;
}

export default function LinesView({
  lines,
  networkFilter,
  webhookVerifiedAt,
  onRefreshLines,
  onReconnectLine,
  onReregisterLine,
  onToggleArchiveLine,
  onAddLine,
  onVerifyWebhook,
}: LinesViewProps) {
  const [tab, setTab] = useState<'active' | 'archived'>('active');
  const [reviewLineId, setReviewLineId] = useState<string | null>(null);
  const [qrModalOpen, setQrModalOpen] = useState(false);
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const [newName, setNewName] = useState('');
  const [newPhone, setNewPhone] = useState('+54 9 11 ');
  const [newNetwork, setNewNetwork] = useState<'Red principal' | 'Z1'>(
    'Red principal'
  );
  const [newProvider, setNewProvider] = useState<
    'Zernio' | 'Meta' | 'Evolution'
  >('Zernio');

  const scopedLines = useMemo(() => {
    if (networkFilter === 'all') return lines;
    return lines.filter((l) => l.network === networkFilter);
  }, [lines, networkFilter]);

  const activeLines = useMemo(
    () => scopedLines.filter((l) => !l.archived),
    [scopedLines]
  );
  const archivedLines = useMemo(
    () => scopedLines.filter((l) => l.archived),
    [scopedLines]
  );

  const healthyCount = activeLines.filter(
    (l) => l.status === 'Funcionando'
  ).length;
  const problemCount = activeLines.filter(
    (l) => l.status === 'Con problemas'
  ).length;

  const displayedLines = tab === 'active' ? activeLines : archivedLines;
  const reviewLine = lines.find((l) => l.id === reviewLineId) || null;

  const handleRefresh = () => {
    setRefreshing(true);
    onRefreshLines();
    setTimeout(() => setRefreshing(false), 400);
  };

  const handleCreateLine = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newPhone.trim()) return;
    onAddLine(newName.trim(), newPhone.trim(), newNetwork, newProvider);
    setNewName('');
    setNewPhone('+54 9 11 ');
    setAddModalOpen(false);
  };

  // Deterministic 9x9 QR grid pattern
  const qrPattern = [
    1, 1, 1, 0, 1, 0, 1, 1, 1,
    1, 0, 1, 1, 0, 1, 1, 0, 1,
    1, 1, 1, 0, 1, 1, 1, 1, 1,
    0, 1, 0, 1, 0, 1, 0, 1, 0,
    1, 0, 1, 1, 1, 0, 1, 0, 1,
    0, 1, 1, 0, 1, 1, 0, 1, 0,
    1, 1, 1, 0, 1, 0, 1, 0, 1,
    1, 0, 1, 1, 0, 1, 0, 1, 1,
    1, 1, 1, 0, 1, 1, 1, 1, 0,
  ];

  return (
    <main className="flex-1 min-w-0 p-6 flex flex-col gap-4">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-headline text-[24px] leading-[32px] tracking-[-0.3px] font-semibold text-text-1">
            Líneas de WhatsApp
          </h1>
          <p className="font-body text-[13px] text-text-2 tabular-nums">
            {activeLines.length} activas · {healthyCount} funcionando ·{' '}
            {problemCount} con problemas · {archivedLines.length} archivada
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleRefresh}
            className="h-8 px-3 rounded-[6px] border border-border-strong bg-surface-2 hover:bg-surface-3 font-label text-[13px] font-medium text-text-1 inline-flex items-center gap-1.5 transition-colors"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`}
            />
            <span>Actualizar estado</span>
          </button>
          <button
            type="button"
            onClick={() => setQrModalOpen(true)}
            className="h-8 px-3 rounded-[6px] border border-border-strong bg-surface-2 hover:bg-surface-3 font-label text-[13px] font-medium text-text-1 transition-colors"
          >
            Conectar por QR
          </button>
          <button
            type="button"
            onClick={() => setAddModalOpen(true)}
            className="h-8 px-3 rounded-[6px] bg-accent hover:bg-accent/90 font-label text-[13px] font-medium text-on-accent transition-colors"
          >
            Conectar línea
          </button>
        </div>
      </header>

      <div className="inline-flex self-start rounded-[6px] border border-border-subtle bg-surface-1 p-1 gap-1">
        <button
          type="button"
          onClick={() => setTab('active')}
          className={`rounded-[6px] px-2.5 py-1 font-label text-[12px] font-medium tabular-nums transition-colors ${
            tab === 'active'
              ? 'bg-accent text-on-accent'
              : 'text-text-2 hover:text-text-1'
          }`}
        >
          Activas ({activeLines.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('archived')}
          className={`rounded-[6px] px-2.5 py-1 font-label text-[12px] font-medium tabular-nums transition-colors ${
            tab === 'archived'
              ? 'bg-accent text-on-accent'
              : 'text-text-2 hover:text-text-1'
          }`}
        >
          Archivadas ({archivedLines.length})
        </button>
      </div>

      {/* Grid 3 columnas de tarjetas de líneas */}
      <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 items-stretch">
        {displayedLines.map((line) => {
          const isHealthy = line.status === 'Funcionando';
          const qualityColor =
            line.quality === 'Alta'
              ? 'text-success'
              : line.quality === 'Media'
                ? 'text-warning'
                : 'text-danger';
          const pct =
            line.dailyLimit && line.dailyLimit > 0
              ? Math.min(100, Math.round((line.dailySent / line.dailyLimit) * 100))
              : 0;

          return (
            <article
              key={line.id}
              className="rounded-[10px] border border-border-subtle bg-surface-1 p-4 flex flex-col justify-between gap-3"
            >
              <div className="flex flex-col gap-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h2 className="font-headline text-[16px] font-semibold text-text-1 flex items-center gap-1.5">
                      <span
                        className={`h-2 w-2 rounded-full shrink-0 ${
                          isHealthy ? 'bg-success' : 'bg-danger'
                        }`}
                      />
                      <span className="truncate">{line.name}</span>
                    </h2>
                    <p className="font-label text-[12px] text-text-2 tabular-nums mt-0.5 truncate">
                      {line.phone} · {line.network}
                    </p>
                  </div>
                  <span
                    className={`rounded-[6px] border bg-surface-2 px-2 py-0.5 font-label text-[12px] font-medium whitespace-nowrap shrink-0 ${
                      isHealthy
                        ? 'border-success text-success'
                        : 'border-danger text-danger'
                    }`}
                  >
                    {line.status}
                  </span>
                </div>

                <div className="rounded-[6px] border border-border-subtle bg-surface-2 p-3 grid grid-cols-2 gap-3">
                  <div>
                    <span className="font-label text-[12px] text-text-2">
                      Calidad
                    </span>
                    <p
                      className={`font-label text-[13px] font-medium ${qualityColor}`}
                    >
                      {line.quality}
                    </p>
                  </div>
                  <div>
                    <span className="font-label text-[12px] text-text-2">
                      Límite diario
                    </span>
                    {line.dailyLimit ? (
                      <>
                        <p className="font-label text-[13px] font-medium text-text-1 tabular-nums">
                          {line.dailySent} / {line.dailyLimit} día
                        </p>
                        <div className="mt-1 h-1.5 w-full rounded-full bg-surface-3">
                          <div
                            className="h-full rounded-full bg-accent transition-all"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </>
                    ) : (
                      <p className="font-label text-[13px] font-medium text-text-2">
                        Sin dato
                      </p>
                    )}
                  </div>

                  {isHealthy && (
                    <>
                      <div>
                        <span className="font-label text-[12px] text-text-2">
                          Nombre WA
                        </span>
                        <p
                          className={`font-label text-[12px] font-medium ${
                            line.waNameStatus === 'En revisión'
                              ? 'text-warning'
                              : 'text-success'
                          }`}
                        >
                          {line.waNameStatus}
                        </p>
                      </div>
                      <div>
                        <span className="font-label text-[12px] text-text-2">
                          Chats
                        </span>
                        <p className="font-label text-[12px] font-medium text-text-1 tabular-nums">
                          {line.chatsCount} · {line.lastSyncDate}
                        </p>
                      </div>
                    </>
                  )}
                </div>

                {line.issueMessage && !isHealthy && (
                  <div className="rounded-[6px] border border-danger bg-surface-2 p-2.5">
                    <p className="font-body text-[13px] leading-[18px] text-text-1">
                      {line.issueMessage}
                    </p>
                  </div>
                )}
              </div>

              <div className="border-t border-border-subtle pt-2.5 flex items-center justify-between gap-2">
                {!isHealthy ? (
                  <div className="flex items-center gap-2">
                    {line.issueType === 'meta_offline' && (
                      <button
                        type="button"
                        onClick={() => onReregisterLine(line.id)}
                        className="h-8 px-3 rounded-[6px] bg-accent hover:bg-accent/90 font-label text-[13px] font-medium text-on-accent transition-colors"
                      >
                        Re-registrar
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => onReconnectLine(line.id)}
                      className={`h-8 px-3 rounded-[6px] font-label text-[13px] font-medium transition-colors ${
                        line.issueType === 'meta_offline'
                          ? 'border border-border-strong bg-surface-2 hover:bg-surface-3 text-text-1'
                          : 'bg-accent hover:bg-accent/90 text-on-accent'
                      }`}
                    >
                      Reconectar
                    </button>
                  </div>
                ) : (
                  <span className="font-mono text-[11px] text-text-3">
                    {line.provider}
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => setReviewLineId(line.id)}
                  className="font-label text-[12px] font-medium text-text-2 hover:text-text-1 transition-colors"
                >
                  Revisar
                </button>
              </div>
            </article>
          );
        })}
      </section>

      {/* Bloque Cómo funciona */}
      <section className="rounded-[10px] border border-border-subtle bg-surface-1 p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-label text-[13px] font-medium text-text-1">
            Cómo funciona el monitoreo de líneas
          </h3>
          <p className="font-body text-[13px] text-text-2">
            Si Meta marca un número como Offline aparece Re-registrar; si cae la
            calidad conviene bajar el ritmo.
            {webhookVerifiedAt && (
              <span className="ml-2 text-success font-medium inline-flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Webhook Zernio verificado ({webhookVerifiedAt})
              </span>
            )}
          </p>
        </div>
        <button
          type="button"
          onClick={onVerifyWebhook}
          className="h-8 px-3 rounded-[6px] border border-border-strong bg-surface-2 hover:bg-surface-3 font-label text-[13px] font-medium text-text-1 whitespace-nowrap shrink-0 transition-colors"
        >
          Verificar webhook de Zernio
        </button>
      </section>

      {/* Modal Revisar Línea */}
      {reviewLine && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-[2px] flex items-center justify-center p-4"
          onClick={() => setReviewLineId(null)}
        >
          <div
            className="w-full max-w-md rounded-[14px] border border-border-strong bg-surface-1 p-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-border-subtle">
              <div>
                <h3 className="font-headline text-[16px] font-semibold text-text-1">
                  {reviewLine.name}
                </h3>
                <p className="text-[12px] text-text-2 tabular-nums">
                  {reviewLine.phone} · {reviewLine.provider} ·{' '}
                  {reviewLine.network}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setReviewLineId(null)}
                className="text-text-2 hover:text-text-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="py-4 flex flex-col gap-3 text-[13px]">
              <div className="grid grid-cols-2 gap-3 rounded-[8px] border border-border-subtle bg-surface-2 p-3">
                <div>
                  <span className="text-[11px] text-text-3">Estado</span>
                  <p
                    className={`font-medium ${
                      reviewLine.status === 'Funcionando'
                        ? 'text-success'
                        : 'text-danger'
                    }`}
                  >
                    {reviewLine.status}
                  </p>
                </div>
                <div>
                  <span className="text-[11px] text-text-3">Calidad</span>
                  <p className="font-medium text-text-1">
                    {reviewLine.quality}
                  </p>
                </div>
                <div>
                  <span className="text-[11px] text-text-3">Nombre WA</span>
                  <p className="font-medium text-text-1">
                    {reviewLine.waNameStatus}
                  </p>
                </div>
                <div>
                  <span className="text-[11px] text-text-3">Chats activos</span>
                  <p className="font-medium text-text-1 tabular-nums">
                    {reviewLine.chatsCount}
                  </p>
                </div>
              </div>

              {reviewLine.issueMessage && (
                <div className="rounded-[8px] border border-danger bg-surface-2 p-3 text-[12px] text-text-1">
                  {reviewLine.issueMessage}
                </div>
              )}
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-border-subtle">
              <button
                type="button"
                onClick={() => {
                  onToggleArchiveLine(reviewLine.id);
                  setReviewLineId(null);
                }}
                className="h-8 px-3 rounded-[6px] border border-border-strong bg-surface-2 hover:bg-surface-3 text-[12px] font-medium text-text-2 hover:text-text-1"
              >
                {reviewLine.archived ? 'Restaurar línea' : 'Archivar línea'}
              </button>
              <div className="flex items-center gap-2">
                {reviewLine.status === 'Con problemas' && (
                  <button
                    type="button"
                    onClick={() => {
                      onReconnectLine(reviewLine.id);
                      setReviewLineId(null);
                    }}
                    className="h-8 px-3 rounded-[6px] bg-accent text-on-accent text-[12px] font-medium"
                  >
                    Reconectar ahora
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setReviewLineId(null)}
                  className="h-8 px-3 rounded-[6px] border border-border-strong bg-surface-2 text-[12px] font-medium text-text-1"
                >
                  Cerrar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal Conectar por QR */}
      {qrModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-[2px] flex items-center justify-center p-4"
          onClick={() => setQrModalOpen(false)}
        >
          <div
            className="w-full max-w-sm rounded-[14px] border border-border-strong bg-surface-1 p-5 shadow-2xl text-center"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-border-subtle text-left">
              <div className="flex items-center gap-2">
                <QrCode className="w-4 h-4 text-accent-soft" />
                <h3 className="font-headline text-[16px] font-semibold text-text-1">
                  Vincular WhatsApp por QR
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setQrModalOpen(false)}
                className="text-text-2 hover:text-text-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="my-5 flex flex-col items-center gap-3">
              <div className="p-4 rounded-[10px] bg-white">
                <div className="grid grid-cols-9 gap-1 w-36 h-36">
                  {qrPattern.map((cell, i) => (
                    <div
                      key={i}
                      className={`rounded-[1px] ${
                        cell ? 'bg-black' : 'bg-transparent'
                      }`}
                    />
                  ))}
                </div>
              </div>
              <p className="text-[12px] text-text-2 leading-relaxed">
                Abrí WhatsApp en tu teléfono → Dispositivos vinculados →
                Vincular dispositivo (demo Evolution API).
              </p>
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setQrModalOpen(false)}
                className="h-8 px-3 rounded-[6px] border border-border-strong bg-surface-2 text-[12px] font-medium text-text-1"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => {
                  onAddLine(
                    `Atmósfera QR ${activeLines.length + 1}`,
                    `+54 9 11 524${activeLines.length}-9010`,
                    networkFilter === 'Z1' ? 'Z1' : 'Red principal',
                    'Evolution'
                  );
                  setQrModalOpen(false);
                }}
                className="h-8 px-3 rounded-[6px] bg-accent text-on-accent text-[12px] font-medium"
              >
                Simular escaneo exitoso
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Conectar línea */}
      {addModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-[2px] flex items-center justify-center p-4"
          onClick={() => setAddModalOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-[14px] border border-border-strong bg-surface-1 p-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-border-subtle">
              <h3 className="font-headline text-[16px] font-semibold text-text-1">
                Conectar nueva línea
              </h3>
              <button
                type="button"
                onClick={() => setAddModalOpen(false)}
                className="text-text-2 hover:text-text-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateLine} className="mt-4 flex flex-col gap-3">
              <div>
                <label className="block text-[12px] font-medium text-text-2 mb-1">
                  Nombre identificador
                </label>
                <input
                  type="text"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="Ej: Atmósfera 05"
                  className="w-full h-9 px-3 rounded-[6px] border border-border-strong bg-surface-2 text-[13px] text-text-1 focus:outline-none focus:border-accent"
                />
              </div>

              <div>
                <label className="block text-[12px] font-medium text-text-2 mb-1">
                  Número de teléfono
                </label>
                <input
                  type="text"
                  required
                  value={newPhone}
                  onChange={(e) => setNewPhone(e.target.value)}
                  placeholder="+54 9 11 5240-0000"
                  className="w-full h-9 px-3 rounded-[6px] border border-border-strong bg-surface-2 text-[13px] text-text-1 tabular-nums focus:outline-none focus:border-accent"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[12px] font-medium text-text-2 mb-1">
                    Red
                  </label>
                  <select
                    value={newNetwork}
                    onChange={(e) =>
                      setNewNetwork(e.target.value as 'Red principal' | 'Z1')
                    }
                    className="w-full h-9 px-2.5 rounded-[6px] border border-border-strong bg-surface-2 text-[13px] text-text-1"
                  >
                    <option value="Red principal">Red principal</option>
                    <option value="Z1">Z1</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[12px] font-medium text-text-2 mb-1">
                    Proveedor
                  </label>
                  <select
                    value={newProvider}
                    onChange={(e) =>
                      setNewProvider(
                        e.target.value as 'Zernio' | 'Meta' | 'Evolution'
                      )
                    }
                    className="w-full h-9 px-2.5 rounded-[6px] border border-border-strong bg-surface-2 text-[13px] text-text-1"
                  >
                    <option value="Zernio">Zernio</option>
                    <option value="Meta">Meta Cloud API</option>
                    <option value="Evolution">Evolution API</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setAddModalOpen(false)}
                  className="h-8 px-3 rounded-[6px] border border-border-strong bg-surface-2 text-[13px] font-medium text-text-1"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="h-8 px-4 rounded-[6px] bg-accent text-on-accent text-[13px] font-medium"
                >
                  Conectar línea
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}

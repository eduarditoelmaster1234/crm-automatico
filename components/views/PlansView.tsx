'use client';

import React, { useState } from 'react';
import {
  History,
  Send,
  Plus,
  Check,
  X,
  Smartphone,
} from 'lucide-react';
import { DayLedgerEntry } from '@/lib/types';

interface PlansViewProps {
  availableDays: number;
  dayLedger: DayLedgerEntry[];
  onBuyDays: (days: number, amountUSD: number, label: string) => void;
  onSendDays: (days: number, recipient: string) => void;
}

const PACKAGES = [
  {
    days: 30,
    priceUSD: 75,
    perDay: '2,50',
    discount: null,
  },
  {
    days: 60,
    priceUSD: 142.5,
    perDay: '2,38',
    discount: '-5%',
  },
  {
    days: 120,
    priceUSD: 270,
    perDay: '2,25',
    discount: '-10%',
  },
  {
    days: 240,
    priceUSD: 510,
    perDay: '2,13',
    discount: '-15%',
  },
];

export default function PlansView({
  availableDays,
  dayLedger,
  onBuyDays,
  onSendDays,
}: PlansViewProps) {
  const [simDays, setSimDays] = useState(30);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [sendOpen, setSendOpen] = useState(false);
  const [addCustomOpen, setAddCustomOpen] = useState(false);

  const [sendQty, setSendQty] = useState('5');
  const [sendRecipient, setSendRecipient] = useState('Sub-red VIP Norte');
  const [customDays, setCustomDays] = useState('45');

  const handleSendSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const n = parseInt(sendQty, 10);
    if (!n || n <= 0 || n > availableDays || !sendRecipient.trim()) return;
    onSendDays(n, sendRecipient.trim());
    setSendOpen(false);
  };

  const handleCustomAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const n = parseInt(customDays, 10);
    if (!n || n <= 0) return;
    const rate = n >= 240 ? 2.13 : n >= 120 ? 2.25 : n >= 60 ? 2.38 : 2.5;
    onBuyDays(n, +(n * rate).toFixed(2), `Recarga exacta ${n} días`);
    setAddCustomOpen(false);
  };

  return (
    <main className="flex-1 h-screen overflow-y-auto p-6 flex flex-col gap-5">
      <header>
        <h1 className="font-headline text-[22px] font-semibold tracking-tight text-text-1">
          Días disponibles
        </h1>
        <p className="text-[13px] text-text-2 mt-0.5">
          Activá líneas de WhatsApp propias con tu saldo y revendé días a tus
          sub-redes o cajeros.
        </p>
      </header>

      {/* Saldo actual */}
      <section className="rounded-xl border border-gold/25 bg-surface-1 p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-[12px] font-medium text-text-2">
            Saldo actual
          </span>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="font-kpi text-[36px] font-semibold text-gold tabular-nums">
              {availableDays}
            </span>
            <span className="text-[15px] text-text-2">días</span>
          </div>
          <p className="text-[12px] text-text-3 mt-1">
            Podés mantener {availableDays} líneas activas por 1 día, o 1 línea
            durante {availableDays} días.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setHistoryOpen(true)}
            className="h-9 px-3.5 rounded-lg border border-white/[0.08] bg-surface-2 hover:bg-surface-3 text-[12px] font-medium text-text-1 inline-flex items-center gap-1.5 transition-colors"
          >
            <History className="w-3.5 h-3.5" />
            Historial
          </button>
          <button
            type="button"
            onClick={() => setSendOpen(true)}
            className="h-9 px-3.5 rounded-lg border border-white/[0.08] bg-surface-2 hover:bg-surface-3 text-[12px] font-medium text-text-1 inline-flex items-center gap-1.5 transition-colors"
          >
            <Send className="w-3.5 h-3.5" />
            Enviar días
          </button>
          <button
            type="button"
            onClick={() => setAddCustomOpen(true)}
            className="h-9 px-4 rounded-lg gold-gradient text-on-gold text-[12px] font-semibold inline-flex items-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" />
            Agregar días
          </button>
        </div>
      </section>

      {/* Paquetes sugeridos y descuentos por volumen */}
      <section className="rounded-xl border border-white/[0.06] bg-surface-1 p-5 flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-headline text-[15px] font-semibold text-text-1">
            Paquetes sugeridos y descuentos por volumen
          </h2>
          <span className="text-[12px] text-text-3">
            Base U$D 2,50 / día · o elegí la cantidad exacta
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {PACKAGES.map((pkg) => (
            <button
              key={pkg.days}
              type="button"
              onClick={() =>
                onBuyDays(
                  pkg.days,
                  pkg.priceUSD,
                  `Paquete ${pkg.days} días (${pkg.discount || 'Tarifa base'})`
                )
              }
              className="rounded-xl border border-white/[0.08] bg-surface-2 hover:border-gold/40 hover:bg-surface-3 p-4 text-left flex flex-col justify-between gap-3 transition-all group"
            >
              <div className="flex items-center justify-between gap-2 w-full">
                <span className="text-[13px] font-semibold text-text-1">
                  {pkg.days} días
                </span>
                {pkg.discount && (
                  <span className="rounded px-1.5 py-0.5 bg-emerald/15 border border-emerald/30 text-[10px] font-semibold text-emerald">
                    {pkg.discount}
                  </span>
                )}
              </div>

              <div>
                <p className="font-kpi text-[20px] font-semibold text-gold tabular-nums">
                  U$D{' '}
                  {pkg.priceUSD.toLocaleString('es-AR', {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                </p>
                <p className="text-[11px] text-text-3 mt-0.5 tabular-nums">
                  U$D {pkg.perDay} / día
                </p>
              </div>

              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-text-2 group-hover:text-gold">
                <Check className="w-3 h-3" />
                Acreditar paquete
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* Simulador: Cómo rinden tus días */}
      <section className="rounded-xl border border-white/[0.06] bg-surface-1 p-5 flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-headline text-[15px] font-semibold text-text-1">
              Cómo se usan tus días
            </h2>
            <p className="text-[12px] text-text-2 mt-0.5">
              Cada día mantiene 1 línea activa durante 24 horas. Podés
              repartirlos libremente entre tus números; por ejemplo, con{' '}
              <strong className="text-gold">{simDays} días</strong>:
            </p>
          </div>

          <div className="inline-flex rounded-lg border border-white/[0.06] bg-surface-2 p-1 gap-1">
            {[12, 30, 60, 120].map((val) => (
              <button
                key={val}
                type="button"
                onClick={() => setSimDays(val)}
                className={`rounded-md px-2.5 py-1 text-[11px] font-medium tabular-nums transition-all ${
                  simDays === val
                    ? 'gold-gradient text-on-gold font-semibold'
                    : 'text-text-2 hover:text-text-1'
                }`}
              >
                {val}d
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {[1, 2, 3].map((linesCount) => {
            const coverageDays = Math.floor(simDays / linesCount);
            return (
              <div
                key={linesCount}
                className="rounded-xl border border-white/[0.06] bg-surface-2 p-4 flex flex-col items-center justify-center text-center"
              >
                <span className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-text-1">
                  <Smartphone className="w-3.5 h-3.5 text-gold" />
                  {linesCount} {linesCount === 1 ? 'línea' : 'líneas'}
                </span>
                <span className="text-[12px] text-text-2 tabular-nums mt-1">
                  {coverageDays} días continuos
                </span>
              </div>
            );
          })}
        </div>
      </section>

      {/* Modal Historial */}
      {historyOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setHistoryOpen(false)}
        >
          <div
            className="w-full max-w-lg rounded-2xl border border-white/[0.1] bg-surface-2 shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 border-b border-white/[0.06] flex items-center justify-between">
              <h3 className="font-headline text-[16px] font-semibold text-text-1">
                Historial de movimientos de días
              </h3>
              <button
                type="button"
                onClick={() => setHistoryOpen(false)}
                className="h-8 w-8 rounded-md hover:bg-surface-3 flex items-center justify-center text-text-2"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="max-h-[380px] overflow-y-auto divide-y divide-white/[0.05]">
              {dayLedger.map((entry) => (
                <div
                  key={entry.id}
                  className="px-6 py-3 flex items-center justify-between gap-4"
                >
                  <div>
                    <p className="text-[13px] font-medium text-text-1">
                      {entry.description}
                    </p>
                    <p className="text-[11px] text-text-3 mt-0.5 tabular-nums">
                      {entry.date}
                      {entry.amountUSD ? ` · US$ ${entry.amountUSD}` : ''}
                    </p>
                  </div>
                  <span
                    className={`font-mono text-[13px] font-semibold tabular-nums shrink-0 ${
                      entry.deltaDays > 0 ? 'text-emerald' : 'text-gold'
                    }`}
                  >
                    {entry.deltaDays > 0
                      ? `+${entry.deltaDays}d`
                      : `${entry.deltaDays}d`}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Modal Enviar días (reventa / sub-red) */}
      {sendOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setSendOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-white/[0.1] bg-surface-2 p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="font-headline text-[16px] font-semibold text-text-1">
              Transferir / revender días
            </h3>
            <p className="text-[12px] text-text-2 mt-1">
              Saldo disponible: {availableDays} días
            </p>
            <form onSubmit={handleSendSubmit} className="mt-4 flex flex-col gap-3">
              <div>
                <label className="block text-[12px] font-medium text-text-2 mb-1">
                  Cuenta o sub-red destinataria
                </label>
                <input
                  type="text"
                  required
                  value={sendRecipient}
                  onChange={(e) => setSendRecipient(e.target.value)}
                  className="w-full h-9 px-3 rounded-lg border border-white/[0.1] bg-surface-1 text-[13px] text-text-1 focus:outline-none focus:border-gold"
                />
              </div>
              <div>
                <label className="block text-[12px] font-medium text-text-2 mb-1">
                  Cantidad de días
                </label>
                <input
                  type="number"
                  min={1}
                  max={Math.max(1, availableDays)}
                  required
                  value={sendQty}
                  onChange={(e) => setSendQty(e.target.value)}
                  className="w-full h-9 px-3 rounded-lg border border-white/[0.1] bg-surface-1 text-[13px] font-semibold text-gold tabular-nums focus:outline-none focus:border-gold"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setSendOpen(false)}
                  className="h-9 px-4 rounded-lg border border-white/[0.08] bg-surface-3 text-[12px] text-text-1"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="h-9 px-4 rounded-lg gold-gradient text-on-gold text-[12px] font-semibold"
                >
                  Enviar días
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Agregar días exactos */}
      {addCustomOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setAddCustomOpen(false)}
        >
          <div
            className="w-full max-w-sm rounded-2xl border border-white/[0.1] bg-surface-2 p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="font-headline text-[16px] font-semibold text-text-1">
              Cargar cantidad exacta de días
            </h3>
            <form onSubmit={handleCustomAdd} className="mt-4 flex flex-col gap-3">
              <div>
                <label className="block text-[12px] font-medium text-text-2 mb-1">
                  Días a acreditar
                </label>
                <input
                  type="number"
                  min={1}
                  max={365}
                  required
                  value={customDays}
                  onChange={(e) => setCustomDays(e.target.value)}
                  className="w-full h-9 px-3 rounded-lg border border-white/[0.1] bg-surface-1 text-[14px] font-semibold text-gold tabular-nums focus:outline-none focus:border-gold"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setAddCustomOpen(false)}
                  className="h-9 px-4 rounded-lg border border-white/[0.08] bg-surface-3 text-[12px] text-text-1"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="h-9 px-4 rounded-lg gold-gradient text-on-gold text-[12px] font-semibold"
                >
                  Confirmar recarga
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}

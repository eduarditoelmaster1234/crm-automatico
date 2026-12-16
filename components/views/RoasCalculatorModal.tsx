'use client';

import React, { useState, useMemo } from 'react';
import { X, Calculator, Sparkles, RotateCcw } from 'lucide-react';
import { formatMoney } from '@/lib/seed-data';

interface RoasCalculatorModalProps {
  open: boolean;
  onClose: () => void;
  currency: 'ARS' | 'USD';
  usdRate: number;
  liveDefaults?: {
    adSpend: number;
    conversations: number;
    sales: number;
    revenue: number;
  };
}

export default function RoasCalculatorModal({
  open,
  onClose,
  currency,
  usdRate,
  liveDefaults,
}: RoasCalculatorModalProps) {
  const [adSpend, setAdSpend] = useState('400');
  const [conversations, setConversations] = useState('100');
  const [sales, setSales] = useState('10');
  const [revenue, setRevenue] = useState('1600');
  const [grossMargin, setGrossMargin] = useState('62.5');

  const metrics = useMemo(() => {
    const inv = parseFloat(adSpend) || 0;
    const conv = parseFloat(conversations) || 0;
    const vtas = parseFloat(sales) || 0;
    const fact = parseFloat(revenue) || 0;
    const marginInput = grossMargin.trim() === '' ? 100 : parseFloat(grossMargin);
    const marginPct = Number.isFinite(marginInput) ? marginInput : 100;

    const roas = inv > 0 && fact > 0 ? fact / inv : null;
    const closeRate = conv > 0 && vtas >= 0 ? (vtas / conv) * 100 : null;
    const costPerSale = vtas > 0 && inv > 0 ? inv / vtas : null;
    const costPerConv = conv > 0 && inv > 0 ? inv / conv : null;
    const netProfit =
      fact > 0 || inv > 0 ? fact * (marginPct / 100) - inv : null;

    return { roas, closeRate, costPerSale, costPerConv, netProfit, marginPct };
  }, [adSpend, conversations, sales, revenue, grossMargin]);

  if (!open) return null;

  const fmtVal = (n: number) => {
    const prefix = currency === 'USD' ? 'US$ ' : '$ ';
    return `${prefix}${n.toLocaleString('es-AR', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  };

  const handleLoadLive = () => {
    if (!liveDefaults) return;
    const factor = currency === 'USD' ? usdRate : 1;
    setAdSpend(String(Math.round(liveDefaults.adSpend / factor)));
    setConversations(String(liveDefaults.conversations));
    setSales(String(liveDefaults.sales));
    setRevenue(String(Math.round(liveDefaults.revenue / factor)));
    setGrossMargin('70');
  };

  const handleReset = () => {
    setAdSpend('');
    setConversations('');
    setSales('');
    setRevenue('');
    setGrossMargin('');
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-2xl border border-white/[0.1] bg-surface-2 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 pt-5 pb-4 border-b border-white/[0.06] flex items-start justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-widest text-gold">
              <Calculator className="w-3 h-3" />
              Calculadora
            </span>
            <h2 className="font-headline text-[19px] font-semibold text-text-1 mt-1">
              Calculadora de ROAS: qué es y cómo se calcula
            </h2>
            <p className="text-[12px] leading-[18px] text-text-2 mt-1.5">
              El ROAS es lo que facturás por cada peso que ponés en anuncios:
              facturación ÷ inversión. Calculá el de tus anuncios, cuánto te
              cuesta cada venta al lado de cada chat y, con tu margen, la
              utilidad neta de la sala.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="h-8 w-8 rounded-md hover:bg-surface-3 flex items-center justify-center text-text-2 shrink-0"
            aria-label="Cerrar calculadora"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 flex flex-col gap-4 max-h-[78vh] overflow-y-auto">
          <div className="flex items-center justify-between gap-2">
            {liveDefaults && (
              <button
                type="button"
                onClick={handleLoadLive}
                className="h-7 px-2.5 rounded-md border border-gold/30 bg-gold/10 hover:bg-gold/15 text-[11px] font-medium text-gold inline-flex items-center gap-1.5 transition-colors"
              >
                <Sparkles className="w-3 h-3" />
                Cargar datos en vivo ({formatMoney(liveDefaults.revenue, currency, usdRate)})
              </button>
            )}
            <button
              type="button"
              onClick={handleReset}
              className="h-7 px-2.5 rounded-md border border-white/[0.08] bg-surface-3 hover:text-text-1 text-[11px] font-medium text-text-2 inline-flex items-center gap-1 ml-auto"
            >
              <RotateCcw className="w-3 h-3" />
              Limpiar
            </button>
          </div>

          <div className="flex flex-col gap-3">
            <div>
              <label className="block text-[12px] font-medium text-text-2 mb-1">
                Inversión en anuncios ({currency})
              </label>
              <input
                type="number"
                min={0}
                value={adSpend}
                onChange={(e) => setAdSpend(e.target.value)}
                placeholder="Ej: 400"
                className="w-full h-9 px-3 rounded-lg border border-white/[0.08] bg-surface-1 text-[13px] text-text-1 tabular-nums focus:outline-none focus:border-gold/60"
              />
            </div>

            <div>
              <label className="block text-[12px] font-medium text-text-2 mb-1">
                Conversaciones recibidas (opcional)
              </label>
              <input
                type="number"
                min={0}
                value={conversations}
                onChange={(e) => setConversations(e.target.value)}
                placeholder="Ej: 100"
                className="w-full h-9 px-3 rounded-lg border border-white/[0.08] bg-surface-1 text-[13px] text-text-1 tabular-nums focus:outline-none focus:border-gold/60"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[12px] font-medium text-text-2 mb-1">
                  Ventas cerradas
                </label>
                <input
                  type="number"
                  min={0}
                  value={sales}
                  onChange={(e) => setSales(e.target.value)}
                  placeholder="Ej: 10"
                  className="w-full h-9 px-3 rounded-lg border border-white/[0.08] bg-surface-1 text-[13px] text-text-1 tabular-nums focus:outline-none focus:border-gold/60"
                />
              </div>
              <div>
                <label className="block text-[12px] font-medium text-text-2 mb-1">
                  Facturación de esas ventas ({currency})
                </label>
                <input
                  type="number"
                  min={0}
                  value={revenue}
                  onChange={(e) => setRevenue(e.target.value)}
                  placeholder="Ej: 1600"
                  className="w-full h-9 px-3 rounded-lg border border-white/[0.08] bg-surface-1 text-[13px] text-text-1 tabular-nums focus:outline-none focus:border-gold/60"
                />
              </div>
            </div>

            <div>
              <label className="block text-[12px] font-medium text-text-2 mb-1">
                Margen bruto (opcional) %
              </label>
              <input
                type="number"
                min={0}
                max={100}
                step="0.5"
                value={grossMargin}
                onChange={(e) => setGrossMargin(e.target.value)}
                placeholder="Ej: 62,5 (si lo dejás vacío se calcula al 100%)"
                className="w-full h-9 px-3 rounded-lg border border-white/[0.08] bg-surface-1 text-[13px] text-text-1 tabular-nums focus:outline-none focus:border-gold/60"
              />
            </div>
          </div>

          {/* Resultados */}
          <div className="pt-1">
            <span className="block font-mono text-[10px] uppercase tracking-widest text-text-3 mb-2">
              Resultado
            </span>
            <div className="rounded-xl border border-white/[0.08] bg-surface-1 overflow-hidden">
              <div className="grid grid-cols-2 divide-x divide-white/[0.06] border-b border-white/[0.06]">
                <div className="p-3.5">
                  <span className="text-[10px] font-medium uppercase tracking-wider text-text-3">
                    ROAS
                  </span>
                  <p
                    className={`font-kpi text-[22px] font-semibold tabular-nums mt-0.5 ${
                      metrics.roas === null
                        ? 'text-text-2'
                        : metrics.roas >= 2
                          ? 'text-emerald'
                          : 'text-gold'
                    }`}
                  >
                    {metrics.roas !== null
                      ? `${metrics.roas.toFixed(2)}x`
                      : '—'}
                  </p>
                  <p className="text-[11px] text-text-3 mt-0.5">
                    Facturación ÷ inversión.
                  </p>
                </div>

                <div className="p-3.5">
                  <span className="text-[10px] font-medium uppercase tracking-wider text-text-3">
                    Tasa de cierre
                  </span>
                  <p className="font-kpi text-[22px] font-semibold text-text-1 tabular-nums mt-0.5">
                    {metrics.closeRate !== null
                      ? `${metrics.closeRate.toFixed(1)}%`
                      : '—'}
                  </p>
                  <p className="text-[11px] text-text-3 mt-0.5">
                    Ventas ÷ conversaciones.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 divide-x divide-white/[0.06] border-b border-white/[0.06]">
                <div className="p-3.5">
                  <span className="text-[10px] font-medium uppercase tracking-wider text-text-3">
                    Costo por venta
                  </span>
                  <p className="font-kpi text-[18px] font-semibold text-text-1 tabular-nums mt-0.5">
                    {metrics.costPerSale !== null
                      ? fmtVal(metrics.costPerSale)
                      : '—'}
                  </p>
                  <p className="text-[11px] text-text-3 mt-0.5">
                    Inversión ÷ ventas cerradas.
                  </p>
                </div>

                <div className="p-3.5">
                  <span className="text-[10px] font-medium uppercase tracking-wider text-text-3">
                    Costo por conversación
                  </span>
                  <p className="font-kpi text-[18px] font-semibold text-text-1 tabular-nums mt-0.5">
                    {metrics.costPerConv !== null
                      ? fmtVal(metrics.costPerConv)
                      : '—'}
                  </p>
                  <p className="text-[11px] text-text-3 mt-0.5">
                    Lo que Meta optimiza si solo ve mensajes.
                  </p>
                </div>
              </div>

              <div className="p-3.5 bg-surface-2/60">
                <span className="text-[10px] font-medium uppercase tracking-wider text-text-3">
                  Utilidad neta
                </span>
                <p
                  className={`font-kpi text-[22px] font-semibold tabular-nums mt-0.5 ${
                    metrics.netProfit === null
                      ? 'text-text-2'
                      : metrics.netProfit >= 0
                        ? 'text-gold'
                        : 'text-ruby'
                  }`}
                >
                  {metrics.netProfit !== null
                    ? fmtVal(metrics.netProfit)
                    : '—'}
                </p>
                <p className="text-[11px] text-text-3 mt-0.5">
                  Facturación × margen bruto ({metrics.marginPct}%) − inversión
                  en anuncios.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

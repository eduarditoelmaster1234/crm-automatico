'use client';

import React, { useState, useMemo } from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import {
  Calculator,
  TrendingUp,
  ArrowUpRight,
  ChevronRight,
  Crown,
  Sparkles,
} from 'lucide-react';
import {
  AgentItem,
  NetworkFilter,
  PerformancePeriod,
} from '@/lib/types';
import { formatMoney, getPerformanceDataset } from '@/lib/seed-data';

interface PerformanceViewProps {
  networkFilter: NetworkFilter;
  onChangeNetwork: (n: NetworkFilter) => void;
  agents: AgentItem[];
  liveApprovedDelta: number;
  currency: 'ARS' | 'USD';
  usdRate: number;
  onOpenRoasCalculator: () => void;
}

const PERIODS: PerformancePeriod[] = ['Hoy', '7 días', '30 días', 'Este mes'];

export default function PerformanceView({
  networkFilter,
  onChangeNetwork,
  agents,
  liveApprovedDelta,
  currency,
  usdRate,
  onOpenRoasCalculator,
}: PerformanceViewProps) {
  const [period, setPeriod] = useState<PerformancePeriod>('30 días');

  const data = useMemo(
    () => getPerformanceDataset(period, networkFilter),
    [period, networkFilter]
  );

  const liveNet = data.net + liveApprovedDelta;
  const liveTotalLoaded = data.totalLoaded + liveApprovedDelta;
  const liveRoas =
    data.adSpend > 0 ? +(liveTotalLoaded / data.adSpend).toFixed(1) : data.roas;

  const chartData = useMemo(() => {
    if (liveApprovedDelta === 0 || data.chartPoints.length === 0) {
      return data.chartPoints;
    }
    return data.chartPoints.map((pt, idx) =>
      idx === data.chartPoints.length - 1
        ? { ...pt, cargado: pt.cargado + liveApprovedDelta }
        : pt
    );
  }, [data.chartPoints, liveApprovedDelta]);

  const scopedAgents = useMemo(() => {
    const list =
      networkFilter === 'all'
        ? agents
        : agents.filter((a) => a.network === networkFilter);
    return [...list].sort((a, b) => b.loadedToday - a.loadedToday);
  }, [agents, networkFilter]);

  const funnelSteps = [
    {
      label: 'Clics en landing',
      value: data.funnel.clicks,
      pct: '100%',
      accent: 'text-text-1 border-white/[0.08]',
    },
    {
      label: 'Chats iniciados',
      value: data.funnel.chats,
      pct: `${Math.round((data.funnel.chats / data.funnel.clicks) * 100)}%`,
      accent: 'text-text-1 border-white/[0.08]',
    },
    {
      label: 'Usuarios creados',
      value: data.funnel.usersCreated,
      pct: `${Math.round((data.funnel.usersCreated / data.funnel.chats) * 100)}%`,
      accent: 'text-text-1 border-white/[0.08]',
    },
    {
      label: '1ª Carga',
      value: data.funnel.firstCharge,
      pct: `${Math.round((data.funnel.firstCharge / data.funnel.chats) * 100)}%`,
      accent: 'text-gold border-gold/30',
    },
    {
      label: 'Recargas VIP',
      value: data.funnel.recharges,
      pct: `${Math.round((data.funnel.recharges / data.funnel.firstCharge) * 100)}%`,
      accent: 'text-emerald border-emerald/30',
    },
  ];

  return (
    <main className="flex-1 h-screen overflow-y-auto p-6 flex flex-col gap-5">
      {/* Header */}
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-headline text-[22px] font-semibold tracking-tight text-text-1">
            Rendimiento & ROAS
          </h1>
          <p className="text-[13px] text-text-2 mt-0.5">
            Atribución en tiempo real desde clics de campaña hasta recargas VIP
            y eventos Meta CAPI.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Selector de red rápido */}
          <div className="inline-flex rounded-lg border border-white/[0.06] bg-surface-1 p-1 gap-1">
            {(['all', 'Red Principal', 'VIP Norte'] as NetworkFilter[]).map(
              (net) => {
                const active = networkFilter === net;
                return (
                  <button
                    key={net}
                    type="button"
                    onClick={() => onChangeNetwork(net)}
                    className={`rounded-md px-2.5 py-1 text-[11px] font-medium transition-all ${
                      active
                        ? 'bg-surface-3 text-gold border border-gold/25'
                        : 'text-text-2 hover:text-text-1'
                    }`}
                  >
                    {net === 'all' ? 'Todas' : net}
                  </button>
                );
              }
            )}
          </div>

          {/* Período */}
          <div className="inline-flex rounded-lg border border-white/[0.06] bg-surface-1 p-1 gap-1">
            {PERIODS.map((p) => {
              const active = period === p;
              return (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPeriod(p)}
                  className={`rounded-md px-2.5 py-1 text-[11px] font-medium transition-all ${
                    active
                      ? 'gold-gradient text-on-gold font-semibold'
                      : 'text-text-2 hover:text-text-1'
                  }`}
                >
                  {p}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={onOpenRoasCalculator}
            className="h-8 px-3 rounded-lg border border-gold/30 bg-gold/10 hover:bg-gold/20 text-[12px] font-semibold text-gold inline-flex items-center gap-1.5 transition-colors"
          >
            <Calculator className="w-3.5 h-3.5" />
            Calculadora ROAS
          </button>
        </div>
      </header>

      {/* Bento Grid Asimétrica */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-3.5">
        {/* Hero Card: Neto */}
        <div className="lg:col-span-5 rounded-xl border border-gold/25 bg-surface-1 p-5 flex flex-col justify-between shadow-[0_0_32px_rgba(229,185,92,0.06)]">
          <div className="flex items-start justify-between gap-2">
            <div>
              <span className="inline-flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wider text-gold">
                <Crown className="w-3.5 h-3.5" />
                Neto operativo (Cargado − Retirado)
              </span>
              <p className="font-kpi text-[34px] font-semibold tracking-tight text-text-1 tabular-nums mt-2">
                {formatMoney(liveNet, currency, usdRate)}
              </p>
            </div>
            <span className="inline-flex items-center gap-1 rounded-md border border-emerald/30 bg-emerald/15 px-2 py-1 text-[11px] font-semibold text-emerald tabular-nums">
              <ArrowUpRight className="w-3.5 h-3.5" />
              {liveRoas}x ROAS
            </span>
          </div>

          <div className="mt-4 pt-3 border-t border-white/[0.06] flex items-center justify-between text-[12px]">
            <span className="text-emerald font-medium">{data.growthLabel}</span>
            <span className="text-text-2 tabular-nums">
              Inversión pauta: {formatMoney(data.adSpend, currency, usdRate)}
            </span>
          </div>
        </div>

        {/* 6 KPIs secundarios */}
        <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-3">
          <div className="rounded-xl border border-white/[0.06] bg-surface-1 p-4">
            <span className="text-[11px] font-medium text-text-2">
              Total cargado
            </span>
            <p className="font-kpi text-[20px] font-semibold text-gold tabular-nums mt-1">
              {formatMoney(liveTotalLoaded, currency, usdRate)}
            </p>
            <p className="text-[11px] text-text-3 mt-1 tabular-nums">
              Ticket prom. {formatMoney(data.avgTicket, currency, usdRate)}
            </p>
          </div>

          <div className="rounded-xl border border-white/[0.06] bg-surface-1 p-4">
            <span className="text-[11px] font-medium text-text-2">
              Retiros pagados
            </span>
            <p className="font-kpi text-[20px] font-semibold text-text-1 tabular-nums mt-1">
              {formatMoney(data.withdrawalsPaid, currency, usdRate)}
            </p>
            <p className="text-[11px] text-text-3 mt-1 tabular-nums">
              {Math.round((data.withdrawalsPaid / liveTotalLoaded) * 100)}% del
              cargado
            </p>
          </div>

          <div className="rounded-xl border border-white/[0.06] bg-surface-1 p-4">
            <span className="text-[11px] font-medium text-text-2">
              Bonos acreditados
            </span>
            <p className="font-kpi text-[20px] font-semibold text-text-1 tabular-nums mt-1">
              {formatMoney(data.bonuses, currency, usdRate)}
            </p>
            <p className="text-[11px] text-text-3 mt-1">Fidelización VIP</p>
          </div>

          <div className="rounded-xl border border-white/[0.06] bg-surface-1 p-4">
            <span className="text-[11px] font-medium text-text-2">
              Tasa de cierre
            </span>
            <p className="font-kpi text-[20px] font-semibold text-emerald tabular-nums mt-1">
              {data.conversionRate}
            </p>
            <p className="text-[11px] text-text-3 mt-1">Chat → 1ª carga</p>
          </div>

          <div className="rounded-xl border border-white/[0.06] bg-surface-1 p-4">
            <span className="text-[11px] font-medium text-text-2">
              Cargas totales
            </span>
            <p className="font-kpi text-[20px] font-semibold text-text-1 tabular-nums mt-1">
              {data.totalCharges}
            </p>
            <p className="text-[11px] text-text-3 mt-1 tabular-nums">
              {data.chatsCount} chats · {data.clicksCount} clics
            </p>
          </div>

          <div className="rounded-xl border border-emerald/25 bg-surface-1 p-4">
            <span className="text-[11px] font-medium text-emerald flex items-center gap-1">
              <TrendingUp className="w-3.5 h-3.5" />
              ROAS en vivo
            </span>
            <p className="font-kpi text-[20px] font-semibold text-emerald tabular-nums mt-1">
              {liveRoas.toFixed(1)}x
            </p>
            <p className="text-[11px] text-amethyst mt-1 flex items-center gap-1">
              <Sparkles className="w-3 h-3" />
              Meta CAPI activo
            </p>
          </div>
        </div>
      </section>

      {/* Gráfico de Área Recharts + Embudo horizontal */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-7 rounded-xl border border-white/[0.06] bg-surface-1 p-5 flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-headline text-[15px] font-semibold text-text-1">
                Cargado vs. Retirado por día
              </h2>
              <p className="text-[12px] text-text-2">
                Flujo operativo del período seleccionado ({period})
              </p>
            </div>
            <div className="flex items-center gap-4 text-[11px]">
              <span className="inline-flex items-center gap-1.5 text-gold">
                <span className="h-2 w-2 rounded-full bg-gold" />
                Cargado
              </span>
              <span className="inline-flex items-center gap-1.5 text-emerald">
                <span className="h-2 w-2 rounded-full bg-emerald" />
                Retirado
              </span>
            </div>
          </div>

          <div className="h-[220px] w-full">
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart
                data={chartData}
                margin={{ top: 10, right: 8, left: 0, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="goldArea" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#E5B95C" stopOpacity={0.38} />
                    <stop offset="95%" stopColor="#E5B95C" stopOpacity={0.0} />
                  </linearGradient>
                  <linearGradient id="emeraldArea" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10B981" stopOpacity={0.28} />
                    <stop offset="95%" stopColor="#10B981" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  stroke="rgba(255,255,255,0.05)"
                  strokeDasharray="3 3"
                  vertical={false}
                />
                <XAxis
                  dataKey="label"
                  stroke="#6B7280"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  stroke="#6B7280"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(v: number) =>
                    currency === 'USD'
                      ? `$${Math.round(v / usdRate)}`
                      : `$${Math.round(v / 1000)}k`
                  }
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#12151E',
                    borderColor: 'rgba(229,185,92,0.25)',
                    borderRadius: '10px',
                    fontSize: '12px',
                    color: '#F4F5F7',
                  }}
                  formatter={(value) =>
                    formatMoney(Number(value ?? 0), currency, usdRate)
                  }
                />
                <Area
                  type="monotone"
                  dataKey="cargado"
                  name="Cargado"
                  stroke="#E5B95C"
                  strokeWidth={2}
                  fill="url(#goldArea)"
                />
                <Area
                  type="monotone"
                  dataKey="retirado"
                  name="Retirado"
                  stroke="#10B981"
                  strokeWidth={1.8}
                  fill="url(#emeraldArea)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Embudo de conversión horizontal / compacto */}
        <div className="lg:col-span-5 rounded-xl border border-white/[0.06] bg-surface-1 p-5 flex flex-col justify-between gap-4">
          <div>
            <h2 className="font-headline text-[15px] font-semibold text-text-1">
              Embudo de conversión
            </h2>
            <p className="text-[12px] text-text-2">
              Clics → Chats → Usuarios → 1ª Carga → Recargas
            </p>
          </div>

          <div className="flex flex-col gap-2.5">
            {funnelSteps.map((step, i) => {
              const widthPct = Math.max(
                18,
                Math.round((step.value / data.funnel.clicks) * 100)
              );
              return (
                <div key={step.label} className="flex flex-col gap-1">
                  <div className="flex items-center justify-between text-[12px]">
                    <span className="text-text-2 flex items-center gap-1.5">
                      <span className="font-mono text-[10px] text-text-3">
                        0{i + 1}
                      </span>
                      {step.label}
                    </span>
                    <span className="tabular-nums font-medium text-text-1">
                      {step.value}{' '}
                      <span className="text-[11px] text-text-3 ml-1">
                        ({step.pct})
                      </span>
                    </span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-surface-2 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        i === 3
                          ? 'gold-gradient'
                          : i === 4
                            ? 'bg-emerald'
                            : 'bg-white/25'
                      }`}
                      style={{ width: `${widthPct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="rounded-lg border border-white/[0.06] bg-surface-2 px-3 py-2 flex items-center justify-between text-[11px] text-text-2">
            <span>Flujo completo con tracking #código</span>
            <span className="inline-flex items-center gap-1 text-gold font-medium">
              Clic a recarga <ChevronRight className="w-3.5 h-3.5" />
            </span>
          </div>
        </div>
      </section>

      {/* Tablas inferiores: Por anuncio / campaña y Por agente / cajero */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-4 pb-4">
        <div className="xl:col-span-7 rounded-xl border border-white/[0.06] bg-surface-1 overflow-hidden">
          <div className="px-4 py-3 border-b border-white/[0.06] flex items-center justify-between">
            <h2 className="font-headline text-[14px] font-semibold text-text-1">
              Por anuncio / campaña
            </h2>
            <span className="text-[11px] text-text-3 font-mono">
              Atribución Meta CAPI
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-surface-2 border-b border-white/[0.06]">
                <tr>
                  <th className="px-3.5 py-2 text-[11px] font-medium text-text-2 uppercase">
                    Campaña
                  </th>
                  <th className="px-3 py-2 text-right text-[11px] font-medium text-text-2 uppercase">
                    Clics
                  </th>
                  <th className="px-3 py-2 text-right text-[11px] font-medium text-text-2 uppercase">
                    Ventas
                  </th>
                  <th className="px-3 py-2 text-right text-[11px] font-medium text-text-2 uppercase">
                    CPA
                  </th>
                  <th className="px-3 py-2 text-right text-[11px] font-medium text-text-2 uppercase">
                    ROAS
                  </th>
                  <th className="px-3 py-2 text-right text-[11px] font-medium text-text-2 uppercase">
                    Neto
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.05] text-[12px]">
                {data.ads.map((ad) => (
                  <tr key={ad.id} className="hover:bg-surface-2/60">
                    <td className="px-3.5 py-2.5">
                      <p className="font-medium text-text-1">{ad.name}</p>
                      <p className="font-mono text-[10px] text-text-3">
                        ID {ad.id}
                      </p>
                    </td>
                    <td className="px-3 py-2.5 text-right tabular-nums text-text-2">
                      {ad.clicks}
                    </td>
                    <td className="px-3 py-2.5 text-right tabular-nums text-text-1 font-medium">
                      {ad.sales}
                    </td>
                    <td className="px-3 py-2.5 text-right tabular-nums text-text-2">
                      {formatMoney(ad.cpa, currency, usdRate)}
                    </td>
                    <td className="px-3 py-2.5 text-right tabular-nums font-semibold text-emerald">
                      {ad.roas.toFixed(1)}x
                    </td>
                    <td className="px-3 py-2.5 text-right tabular-nums font-semibold text-gold">
                      {formatMoney(ad.net, currency, usdRate)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="xl:col-span-5 rounded-xl border border-white/[0.06] bg-surface-1 overflow-hidden">
          <div className="px-4 py-3 border-b border-white/[0.06] flex items-center justify-between">
            <h2 className="font-headline text-[14px] font-semibold text-text-1">
              Por agente / cajero
            </h2>
            <span className="text-[11px] text-text-2">Ranking hoy</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-surface-2 border-b border-white/[0.06]">
                <tr>
                  <th className="px-3.5 py-2 text-[11px] font-medium text-text-2 uppercase">
                    Operador
                  </th>
                  <th className="px-3 py-2 text-right text-[11px] font-medium text-text-2 uppercase">
                    Cargas
                  </th>
                  <th className="px-3 py-2 text-right text-[11px] font-medium text-text-2 uppercase">
                    Cargado hoy
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.05] text-[12px]">
                {scopedAgents.map((ag) => (
                  <tr key={ag.id} className="hover:bg-surface-2/60">
                    <td className="px-3.5 py-2.5">
                      <p className="font-medium text-text-1">{ag.name}</p>
                      <p className="text-[11px] text-text-3">
                        {ag.role} · {ag.network}
                      </p>
                    </td>
                    <td className="px-3 py-2.5 text-right tabular-nums text-text-1">
                      {ag.closedSalesToday}
                    </td>
                    <td className="px-3 py-2.5 text-right tabular-nums font-semibold text-gold">
                      {formatMoney(ag.loadedToday, currency, usdRate)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </main>
  );
}

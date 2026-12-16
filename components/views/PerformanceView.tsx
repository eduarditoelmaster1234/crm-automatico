'use client';

import React, { useState, useMemo } from 'react';
import { ChevronDown } from 'lucide-react';
import { NetworkFilter, PerformancePeriod } from '@/lib/types';
import { formatARS, getPerformanceDataset } from '@/lib/seed-data';

interface PerformanceViewProps {
  networkFilter: NetworkFilter;
  onChangeNetwork: (network: NetworkFilter) => void;
  livePendingCount: number;
  liveApprovedDelta: number;
}

const PERIODS: PerformancePeriod[] = ['Hoy', '7 días', '30 días', 'Este mes'];

export default function PerformanceView({
  networkFilter,
  onChangeNetwork,
  livePendingCount,
  liveApprovedDelta,
}: PerformanceViewProps) {
  const [period, setPeriod] = useState<PerformancePeriod>('30 días');
  const [hoveredPointIdx, setHoveredPointIdx] = useState<number | null>(null);

  const dataset = useMemo(() => {
    const base = getPerformanceDataset(period, networkFilter);
    return {
      ...base,
      pendingCount: livePendingCount,
      totalLoaded: base.totalLoaded + liveApprovedDelta,
      net: base.net + liveApprovedDelta,
    };
  }, [period, networkFilter, livePendingCount, liveApprovedDelta]);

  // Build smooth SVG path from chartPoints
  const chartGeometry = useMemo(() => {
    const pts = dataset.chartPoints;
    const minX = 40;
    const maxX = 540;
    const minY = 30;
    const maxY = 155;
    const maxVal = Math.max(120000, ...pts.map((p) => p.value * 1.12));

    const coords = pts.map((p, idx) => {
      const x =
        pts.length === 1
          ? minX
          : minX + (idx / (pts.length - 1)) * (maxX - minX);
      const y = maxY - (p.value / maxVal) * (maxY - minY);
      return { x, y, ...p };
    });

    if (coords.length === 0) {
      return { linePath: '', areaPath: '', coords: [], yTicks: [120, 80, 40] };
    }

    let linePath = `M${coords[0].x},${coords[0].y}`;
    for (let i = 0; i < coords.length - 1; i++) {
      const p0 = coords[i];
      const p1 = coords[i + 1];
      const midX = (p0.x + p1.x) / 2;
      linePath += ` C${midX},${p0.y} ${midX},${p1.y} ${p1.x},${p1.y}`;
    }

    const areaPath = `${linePath} L${coords[coords.length - 1].x},${maxY} L${coords[0].x},${maxY} Z`;

    const topK = Math.round(maxVal / 1000);
    const yTicks = [topK, Math.round(topK * 0.66), Math.round(topK * 0.33)];

    return { linePath, areaPath, coords, yTicks };
  }, [dataset.chartPoints]);

  return (
    <main className="flex-1 min-w-0 p-6 flex flex-col gap-4">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-headline text-[24px] leading-[32px] tracking-[-0.3px] font-semibold text-text-1">
            Rendimiento
          </h1>
          <p className="font-body text-[13px] text-text-2">
            Métricas derivadas en tiempo real de cargas, retiros, anuncios y
            equipo.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <select
              value={networkFilter}
              onChange={(e) =>
                onChangeNetwork(e.target.value as NetworkFilter)
              }
              aria-label="Filtrar rendimiento por red"
              className="h-8 pl-3 pr-8 rounded-[6px] border border-border-strong bg-surface-1 font-label text-[12px] font-medium text-text-1 appearance-none focus:outline-none focus:border-accent"
            >
              <option value="all" className="bg-surface-2">
                Todas las redes
              </option>
              <option value="Red principal" className="bg-surface-2">
                Red principal
              </option>
              <option value="Z1" className="bg-surface-2">
                Z1
              </option>
            </select>
            <ChevronDown className="w-4 h-4 text-text-2 pointer-events-none absolute right-2 top-1/2 -translate-y-1/2" />
          </div>

          <div className="inline-flex rounded-[6px] border border-border-subtle bg-surface-1 p-1 gap-1">
            {PERIODS.map((p) => {
              const active = period === p;
              return (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPeriod(p)}
                  className={`rounded-[6px] px-2.5 py-1 font-label text-[12px] font-medium transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-accent text-on-accent'
                      : 'text-text-2 hover:text-text-1'
                  }`}
                >
                  {p}
                </button>
              );
            })}
          </div>
        </div>
      </header>

      {/* Bento jerárquico */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        <article className="lg:col-span-5 rounded-[10px] border border-border-strong bg-surface-1 p-4 flex flex-col justify-between gap-3">
          <div>
            <span className="font-label text-[12px] font-medium text-text-2 uppercase">
              Neto (cargado − retirado)
            </span>
            <p className="font-kpi text-[32px] leading-[38px] tracking-[-0.5px] font-semibold text-text-1 tabular-nums mt-1">
              {formatARS(dataset.net)}
            </p>
            <span className="font-label text-[12px] font-medium text-success tabular-nums">
              {dataset.growthLabel}
            </span>
          </div>
          <div className="grid grid-cols-2 gap-3 border-t border-border-subtle pt-3">
            <div>
              <p className="font-label text-[12px] text-text-2">
                Total cargado
              </p>
              <p className="font-headline text-[16px] font-semibold text-success tabular-nums">
                {formatARS(dataset.totalLoaded)}
              </p>
            </div>
            <div>
              <p className="font-label text-[12px] text-text-2">
                Retiros pagados
              </p>
              <p className="font-headline text-[16px] font-semibold text-text-1 tabular-nums">
                {formatARS(dataset.withdrawalsPaid)}
              </p>
            </div>
          </div>
        </article>

        <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-3 items-stretch">
          <article className="rounded-[10px] border border-border-subtle bg-surface-1 p-4 flex flex-col justify-between gap-2">
            <span className="font-label text-[12px] font-medium text-text-2 uppercase">
              Dinero
            </span>
            <div>
              <p className="font-label text-[12px] text-text-2">
                Total cargado
              </p>
              <p className="font-headline text-[20px] leading-[28px] font-semibold text-text-1 tabular-nums">
                {formatARS(dataset.totalLoaded)}
              </p>
            </div>
            <div className="border-t border-border-subtle pt-2">
              <p className="font-label text-[12px] text-text-2">
                Bonos otorgados
              </p>
              <p className="font-label text-[13px] font-medium text-text-1 tabular-nums">
                {formatARS(dataset.bonuses)}
              </p>
            </div>
          </article>

          <article className="rounded-[10px] border border-border-subtle bg-surface-1 p-4 flex flex-col justify-between gap-2">
            <span className="font-label text-[12px] font-medium text-text-2 uppercase">
              Adquisición
            </span>
            <div>
              <p className="font-label text-[12px] text-text-2">
                Chat → 1ª carga
              </p>
              <p className="font-headline text-[20px] leading-[28px] font-semibold text-text-1 tabular-nums">
                {dataset.conversionRate}
              </p>
            </div>
            <div className="grid grid-cols-2 gap-2 border-t border-border-subtle pt-2">
              <div>
                <p className="font-label text-[12px] text-text-2">Chats</p>
                <p className="font-label text-[13px] font-medium text-text-1 tabular-nums">
                  {dataset.chatsCount}
                </p>
              </div>
              <div>
                <p className="font-label text-[12px] text-text-2">Usuarios</p>
                <p className="font-label text-[13px] font-medium text-text-1 tabular-nums">
                  {dataset.usersCreated}
                </p>
              </div>
            </div>
          </article>

          <article className="rounded-[10px] border border-border-subtle bg-surface-1 p-4 flex flex-col justify-between gap-2">
            <span className="font-label text-[12px] font-medium text-text-2 uppercase">
              Operación
            </span>
            <div>
              <p className="font-label text-[12px] text-text-2">
                Cargas totales
              </p>
              <p className="font-headline text-[20px] leading-[28px] font-semibold text-text-1 tabular-nums">
                {dataset.totalCharges}
              </p>
              <p className="font-label text-[12px] text-text-2 tabular-nums">
                Ticket prom. {formatARS(dataset.avgTicket)}
              </p>
            </div>
            <div className="border-t border-border-subtle pt-2">
              <p className="font-label text-[12px] text-text-2">Pendientes</p>
              <p className="font-label text-[13px] font-medium text-warning tabular-nums">
                {dataset.pendingCount}
              </p>
            </div>
          </article>
        </div>
      </section>

      {/* Gráfico + Embudo */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <article className="lg:col-span-7 rounded-[10px] border border-border-subtle bg-surface-1 p-4 flex flex-col gap-3">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="font-headline text-[16px] font-semibold text-text-1">
                Cargado por día
              </h2>
              <p className="font-body text-[13px] text-text-2 tabular-nums">
                Suma diaria equivalente al total cargado (
                {formatARS(dataset.totalLoaded)})
              </p>
            </div>
            {hoveredPointIdx !== null &&
              chartGeometry.coords[hoveredPointIdx] && (
                <div className="rounded-[6px] border border-border-strong bg-surface-2 px-2.5 py-1 text-right">
                  <span className="font-mono text-[11px] text-text-2">
                    {chartGeometry.coords[hoveredPointIdx].label} ·{' '}
                  </span>
                  <span className="font-label text-[12px] font-medium text-accent-soft tabular-nums">
                    {formatARS(chartGeometry.coords[hoveredPointIdx].value)}
                  </span>
                </div>
              )}
          </div>

          <svg
            viewBox="0 0 560 180"
            className="w-full overflow-visible"
            role="img"
            aria-label="Gráfico de cargado por día"
          >
            <line x1="40" y1="30" x2="540" y2="30" stroke="#222229" />
            <line x1="40" y1="75" x2="540" y2="75" stroke="#222229" />
            <line x1="40" y1="120" x2="540" y2="120" stroke="#222229" />
            <line x1="40" y1="155" x2="540" y2="155" stroke="#222229" />

            <path
              d={chartGeometry.areaPath}
              fill="#7C3AED"
              fillOpacity="0.18"
            />
            <path
              d={chartGeometry.linePath}
              fill="none"
              stroke="#A78BFA"
              strokeWidth="2.5"
              strokeLinecap="round"
            />

            <text x="4" y="34" fill="#71717A" fontSize="10">
              $ {chartGeometry.yTicks[0]}k
            </text>
            <text x="4" y="79" fill="#71717A" fontSize="10">
              $ {chartGeometry.yTicks[1]}k
            </text>
            <text x="4" y="124" fill="#71717A" fontSize="10">
              $ {chartGeometry.yTicks[2]}k
            </text>

            {chartGeometry.coords.map((pt, idx) => {
              const showLabel =
                chartGeometry.coords.length <= 5 ||
                idx % 2 === 0 ||
                idx === chartGeometry.coords.length - 1;
              const isHovered = hoveredPointIdx === idx;
              return (
                <g key={pt.label}>
                  {showLabel && (
                    <text
                      x={pt.x}
                      y="172"
                      fill="#71717A"
                      fontSize="10"
                      textAnchor={
                        idx === 0
                          ? 'start'
                          : idx === chartGeometry.coords.length - 1
                            ? 'end'
                            : 'middle'
                      }
                    >
                      {pt.label}
                    </text>
                  )}
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r={isHovered ? 5 : 3.5}
                    fill={isHovered ? '#FAFAFA' : '#A78BFA'}
                    stroke="#7C3AED"
                    strokeWidth="1.5"
                    className="cursor-pointer transition-all"
                    onMouseEnter={() => setHoveredPointIdx(idx)}
                    onMouseLeave={() => setHoveredPointIdx(null)}
                  />
                </g>
              );
            })}
          </svg>
        </article>

        <article className="lg:col-span-5 rounded-[10px] border border-border-subtle bg-surface-1 p-4 flex flex-col gap-3">
          <div>
            <h2 className="font-headline text-[16px] font-semibold text-text-1">
              Embudo de conversión
            </h2>
            <p className="font-body text-[13px] text-text-2">
              Conversión paso a paso y acumulada.
            </p>
          </div>
          <div className="flex flex-col gap-3">
            <div className="flex flex-col gap-1">
              <div className="flex justify-between">
                <span className="font-label text-[12px] font-medium text-text-1">
                  Chats nuevos
                </span>
                <span className="font-label text-[12px] font-medium text-text-1 tabular-nums">
                  {dataset.funnel.newChats}
                </span>
              </div>
              <div className="h-2.5 w-full rounded-full bg-surface-3">
                <div className="h-full w-full rounded-full bg-accent" />
              </div>
            </div>

            <div className="flex flex-col gap-1">
              <div className="flex justify-between">
                <span className="font-label text-[12px] font-medium text-text-1">
                  Usuarios creados
                </span>
                <span className="font-label text-[12px] font-medium text-text-2 tabular-nums">
                  {dataset.funnel.usersCreated} ({dataset.funnel.usersStepPct})
                </span>
              </div>
              <div className="h-2.5 w-full rounded-full bg-surface-3">
                <div
                  className="h-full rounded-full bg-accent transition-all duration-300"
                  style={{
                    width: `${Math.min(
                      100,
                      Math.round(
                        (dataset.funnel.usersCreated /
                          Math.max(1, dataset.funnel.newChats)) *
                          100
                      )
                    )}%`,
                  }}
                />
              </div>
            </div>

            <div className="flex flex-col gap-1">
              <div className="flex justify-between">
                <span className="font-label text-[12px] font-medium text-text-1">
                  Primera carga
                </span>
                <span className="font-label text-[12px] font-medium text-text-2 tabular-nums">
                  {dataset.funnel.firstCharge} (
                  {dataset.funnel.firstChargeStepPct})
                </span>
              </div>
              <div className="h-2.5 w-full rounded-full bg-surface-3">
                <div
                  className="h-full rounded-full bg-accent transition-all duration-300"
                  style={{
                    width: `${Math.min(
                      100,
                      Math.round(
                        (dataset.funnel.firstCharge /
                          Math.max(1, dataset.funnel.newChats)) *
                          100
                      )
                    )}%`,
                  }}
                />
              </div>
            </div>

            <div className="flex flex-col gap-1">
              <div className="flex justify-between">
                <span className="font-label text-[12px] font-medium text-text-1">
                  Recargas
                </span>
                <span className="font-label text-[12px] font-medium text-text-2 tabular-nums">
                  {dataset.funnel.recharges} ({dataset.funnel.rechargesStepPct})
                </span>
              </div>
              <div className="h-2.5 w-full rounded-full bg-surface-3">
                <div
                  className="h-full rounded-full bg-accent transition-all duration-300"
                  style={{
                    width: `${Math.min(
                      100,
                      Math.round(
                        (dataset.funnel.recharges /
                          Math.max(1, dataset.funnel.newChats)) *
                          100
                      )
                    )}%`,
                  }}
                />
              </div>
            </div>
          </div>
        </article>
      </section>

      {/* Tabla Por anuncio */}
      <section className="flex flex-col gap-2">
        <h2 className="font-headline text-[16px] font-semibold text-text-1">
          Por anuncio
        </h2>
        <div className="w-full overflow-x-auto rounded-[10px] border border-border-subtle bg-surface-1">
          <table className="w-full border-collapse text-left">
            <thead className="border-b border-border-subtle bg-surface-2">
              <tr>
                <th scope="col" className="px-3 py-2">
                  <span className="font-label text-[12px] font-medium text-text-2 uppercase">
                    Anuncio
                  </span>
                </th>
                <th scope="col" className="px-3 py-2 text-right">
                  <span className="font-label text-[12px] font-medium text-text-2 uppercase">
                    Chats
                  </span>
                </th>
                <th scope="col" className="px-3 py-2 text-right">
                  <span className="font-label text-[12px] font-medium text-text-2 uppercase">
                    1ª carga
                  </span>
                </th>
                <th scope="col" className="px-3 py-2 text-right">
                  <span className="font-label text-[12px] font-medium text-text-2 uppercase">
                    Conv.
                  </span>
                </th>
                <th scope="col" className="px-3 py-2 text-right">
                  <span className="font-label text-[12px] font-medium text-text-2 uppercase">
                    Cargado
                  </span>
                </th>
                <th scope="col" className="px-3 py-2 text-right">
                  <span className="font-label text-[12px] font-medium text-text-2 uppercase">
                    Retirado
                  </span>
                </th>
                <th scope="col" className="px-3 py-2 text-right">
                  <span className="font-label text-[12px] font-medium text-text-2 uppercase">
                    Neto
                  </span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-subtle">
              {dataset.ads.map((ad) => (
                <tr key={ad.name} className="hover:bg-surface-2/50 transition-colors">
                  <td className="px-3 py-2.5">
                    <span className="font-body text-[13px] text-text-1">
                      {ad.name}
                    </span>
                  </td>
                  <td className="px-3 py-2.5 text-right">
                    <span className="font-body text-[13px] text-text-1 tabular-nums">
                      {ad.chats}
                    </span>
                  </td>
                  <td className="px-3 py-2.5 text-right">
                    <span className="font-body text-[13px] text-text-1 tabular-nums">
                      {ad.firstCharge}
                    </span>
                  </td>
                  <td className="px-3 py-2.5 text-right">
                    <span className="font-body text-[13px] text-text-2 tabular-nums">
                      {ad.conv}
                    </span>
                  </td>
                  <td className="px-3 py-2.5 text-right">
                    <span className="font-body text-[13px] text-success tabular-nums">
                      {formatARS(ad.loaded)}
                    </span>
                  </td>
                  <td className="px-3 py-2.5 text-right">
                    <span className="font-body text-[13px] text-text-2 tabular-nums">
                      {formatARS(ad.withdrawn)}
                    </span>
                  </td>
                  <td className="px-3 py-2.5 text-right">
                    <span className="font-label text-[13px] font-medium text-text-1 tabular-nums">
                      {formatARS(ad.net)}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}

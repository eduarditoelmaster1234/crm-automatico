'use client';

import React, { useState, useMemo } from 'react';
import {
  Search,
  MousePointerClick,
  MessageCircle,
  CheckCircle2,
  ChevronDown,
  Zap,
  ExternalLink,
} from 'lucide-react';
import { NetworkFilter, TrackingEvent, TrackingEventType } from '@/lib/types';
import { formatMoney } from '@/lib/seed-data';

interface AgendaViewProps {
  events: TrackingEvent[];
  networkFilter: NetworkFilter;
  metaAutoCapi: boolean;
  currency: 'ARS' | 'USD';
  usdRate: number;
  onJumpToChat: (chatId: string) => void;
  onOpenReceipt: (receiptId: string) => void;
}

type AgendaFilterTab = 'Todos' | 'Ventas' | 'Chats' | 'Clics';

export default function AgendaView({
  events,
  networkFilter,
  metaAutoCapi,
  currency,
  usdRate,
  onJumpToChat,
  onOpenReceipt,
}: AgendaViewProps) {
  const [filterTab, setFilterTab] = useState<AgendaFilterTab>('Todos');
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const scopedEvents = useMemo(() => {
    if (networkFilter === 'all') return events;
    return events.filter((e) => e.network === networkFilter);
  }, [events, networkFilter]);

  const counts = useMemo(() => {
    return {
      sales: scopedEvents.filter((e) => e.type === 'sale').length,
      chats: scopedEvents.filter((e) => e.type === 'chat').length,
      clicks: scopedEvents.filter((e) => e.type === 'click').length,
    };
  }, [scopedEvents]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return scopedEvents.filter((ev) => {
      if (filterTab === 'Ventas' && ev.type !== 'sale') return false;
      if (filterTab === 'Chats' && ev.type !== 'chat') return false;
      if (filterTab === 'Clics' && ev.type !== 'click') return false;
      if (
        q &&
        !ev.title.toLowerCase().includes(q) &&
        !ev.code.toLowerCase().includes(q) &&
        !ev.campaignName.toLowerCase().includes(q) &&
        !(ev.phone || '').toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [scopedEvents, filterTab, searchQuery]);

  const groupedByDate = useMemo(() => {
    const groups: { date: string; items: TrackingEvent[] }[] = [];
    for (const item of filtered) {
      const existing = groups.find((g) => g.date === item.dateGroup);
      if (existing) {
        existing.items.push(item);
      } else {
        groups.push({ date: item.dateGroup, items: [item] });
      }
    }
    return groups;
  }, [filtered]);

  const renderBadge = (type: TrackingEventType) => {
    if (type === 'sale') {
      return (
        <span className="rounded-md border border-emerald/35 bg-emerald/15 px-2.5 py-1 text-[11px] font-semibold text-emerald whitespace-nowrap">
          Compra / Carga
        </span>
      );
    }
    if (type === 'chat') {
      return (
        <span className="rounded-md border border-white/[0.1] bg-surface-3 px-2.5 py-1 text-[11px] font-medium text-text-1 whitespace-nowrap">
          Chat iniciado
        </span>
      );
    }
    return (
      <span className="rounded-md border border-gold/25 bg-gold/10 px-2.5 py-1 text-[11px] font-medium text-gold whitespace-nowrap">
        Clic en landing
      </span>
    );
  };

  return (
    <main className="flex-1 h-screen overflow-y-auto p-6 flex flex-col gap-5">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="font-headline text-[22px] font-semibold tracking-tight text-text-1">
              Agenda & Tracking
            </h1>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${
                metaAutoCapi
                  ? 'border-amethyst/35 bg-amethyst/15 text-amethyst'
                  : 'border-white/[0.1] bg-surface-2 text-text-2'
              }`}
            >
              <Zap className="w-3 h-3" />
              Meta CAPI: {metaAutoCapi ? 'Automático' : 'Manual'}
            </span>
          </div>
          <p className="text-[13px] text-text-2 tabular-nums mt-1">
            <strong className="text-emerald font-semibold">
              {counts.sales}
            </strong>{' '}
            ventas ·{' '}
            <strong className="text-text-1 font-semibold">
              {counts.chats}
            </strong>{' '}
            chats ·{' '}
            <strong className="text-gold font-semibold">{counts.clicks}</strong>{' '}
            clics en landing
          </p>
        </div>
      </header>

      {/* Search + Segmented Filter */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex-1 min-w-[240px] h-9 px-3 rounded-lg border border-white/[0.08] bg-surface-1 flex items-center gap-2 focus-within:border-gold/50">
          <Search className="w-4 h-4 text-text-2 shrink-0" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Buscar por nombre, teléfono, campaña o código #..."
            className="flex-1 bg-transparent text-[13px] text-text-1 placeholder:text-text-3 focus:outline-none"
          />
        </div>

        <div className="inline-flex rounded-lg border border-white/[0.06] bg-surface-1 p-1 gap-1">
          {(['Todos', 'Ventas', 'Chats', 'Clics'] as AgendaFilterTab[]).map(
            (tab) => {
              const active = filterTab === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setFilterTab(tab)}
                  className={`rounded-md px-3 py-1 text-[12px] font-medium transition-all ${
                    active
                      ? 'gold-gradient text-on-gold font-semibold'
                      : 'text-text-2 hover:text-text-1'
                  }`}
                >
                  {tab}
                </button>
              );
            }
          )}
        </div>
      </div>

      {/* Timeline agrupado por día */}
      <div className="flex flex-col gap-5">
        {groupedByDate.length === 0 ? (
          <div className="rounded-xl border border-white/[0.06] bg-surface-1 p-10 text-center text-[13px] text-text-2">
            No se encontraron eventos de tracking con esos filtros.
          </div>
        ) : (
          groupedByDate.map((group) => (
            <section key={group.date} className="flex flex-col gap-2">
              <h2 className="text-[12px] font-medium text-text-2">
                {group.date}
              </h2>
              <div className="rounded-xl border border-white/[0.06] bg-surface-1 divide-y divide-white/[0.05] overflow-hidden">
                {group.items.map((ev) => {
                  const isExpanded = expandedId === ev.id;
                  return (
                    <div key={ev.id} className="flex flex-col">
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedId(isExpanded ? null : ev.id)
                        }
                        className="w-full px-4 py-3 flex items-center justify-between gap-4 hover:bg-surface-2/70 text-left transition-colors"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span
                            className={`h-9 w-9 shrink-0 rounded-full flex items-center justify-center border ${
                              ev.type === 'sale'
                                ? 'bg-emerald/15 border-emerald/35 text-emerald'
                                : ev.type === 'chat'
                                  ? 'bg-surface-3 border-white/[0.1] text-text-1'
                                  : 'bg-gold/15 border-gold/30 text-gold'
                            }`}
                          >
                            {ev.type === 'sale' ? (
                              <CheckCircle2 className="w-4 h-4" />
                            ) : ev.type === 'chat' ? (
                              <MessageCircle className="w-4 h-4" />
                            ) : (
                              <MousePointerClick className="w-4 h-4" />
                            )}
                          </span>

                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-[13px] font-semibold text-text-1">
                                {ev.title}
                              </span>
                              <span className="rounded bg-surface-3 border border-white/[0.06] px-1.5 py-0.5 font-mono text-[11px] text-text-2">
                                {ev.code}
                              </span>
                              <span className="rounded bg-surface-3 px-1.5 py-0.5 font-mono text-[10px] uppercase text-text-2">
                                {ev.source}
                              </span>
                              {ev.amount !== undefined && (
                                <span className="text-[13px] font-semibold text-gold tabular-nums">
                                  {formatMoney(ev.amount, currency, usdRate)}
                                </span>
                              )}
                            </div>
                            <p className="text-[12px] text-text-2 truncate mt-0.5">
                              {ev.subtitle}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-3 shrink-0">
                          {ev.metaCapiSent && (
                            <span className="hidden sm:inline-flex items-center gap-1 rounded px-2 py-0.5 bg-amethyst/15 border border-amethyst/30 text-[10px] font-medium text-amethyst">
                              Meta {ev.metaEventName} ✓
                            </span>
                          )}
                          {renderBadge(ev.type)}
                          <span className="font-mono text-[11px] text-text-3 tabular-nums">
                            {ev.timestamp}
                          </span>
                          <ChevronDown
                            className={`w-4 h-4 text-text-3 transition-transform ${
                              isExpanded ? 'rotate-180' : ''
                            }`}
                          />
                        </div>
                      </button>

                      {isExpanded && (
                        <div className="px-4 pb-3.5 pt-1 bg-surface-2/60 border-t border-white/[0.04] flex flex-wrap items-center justify-between gap-3 text-[12px]">
                          <div className="flex flex-wrap items-center gap-4 text-text-2">
                            <span>
                              Campaña:{' '}
                              <strong className="text-text-1 font-medium">
                                {ev.campaignName}
                              </strong>
                            </span>
                            <span>
                              Línea:{' '}
                              <strong className="text-text-1 font-medium">
                                {ev.lineName}
                              </strong>
                            </span>
                            <span className="font-mono text-[11px]">
                              fbclid: {ev.fbclid}
                            </span>
                          </div>

                          <div className="flex items-center gap-2">
                            {ev.chatId && (
                              <button
                                type="button"
                                onClick={() => onJumpToChat(ev.chatId!)}
                                className="h-7 px-2.5 rounded border border-white/[0.1] bg-surface-3 hover:border-gold/30 text-[11px] font-medium text-text-1 inline-flex items-center gap-1"
                              >
                                <ExternalLink className="w-3 h-3" />
                                Abrir chat
                              </button>
                            )}
                            {ev.receiptId && (
                              <button
                                type="button"
                                onClick={() => onOpenReceipt(ev.receiptId!)}
                                className="h-7 px-2.5 rounded border border-amethyst/30 bg-amethyst/15 text-[11px] font-medium text-amethyst inline-flex items-center gap-1"
                              >
                                Ver comprobante
                              </button>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          ))
        )}
      </div>
    </main>
  );
}

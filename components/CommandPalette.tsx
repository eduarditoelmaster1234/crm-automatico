'use client';

import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import {
  Search,
  Inbox,
  ScanText,
  Smartphone,
  CalendarClock,
  TrendingUp,
  Layers,
  Users,
  Settings,
  X,
  ArrowRight,
  UserCog,
} from 'lucide-react';
import { CRMState, NavSection } from '@/lib/types';

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  state: CRMState;
  onNavigate: (section: NavSection, targetId?: string) => void;
}

export default function CommandPalette({
  open,
  onClose,
  state,
  onNavigate,
}: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const handleClose = useCallback(() => {
    setQuery('');
    onClose();
  }, [onClose]);

  useEffect(() => {
    if (open) {
      const timer = setTimeout(() => inputRef.current?.focus(), 20);
      return () => clearTimeout(timer);
    }
  }, [open]);

  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (open) handleClose();
      } else if (e.key === 'Escape' && open) {
        handleClose();
      }
    }
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, handleClose]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();

    const sections: {
      id: string;
      title: string;
      subtitle: string;
      section: NavSection;
      icon: React.ComponentType<{ className?: string }>;
    }[] = [
      {
        id: 'nav-inbox',
        title: 'Bandeja de entrada',
        subtitle: 'Atención de cajeros y ficha del jugador',
        section: 'inbox',
        icon: Inbox,
      },
      {
        id: 'nav-receipts',
        title: 'Comprobantes IA',
        subtitle: 'Auditoría y disparo automático a Meta CAPI',
        section: 'receipts',
        icon: ScanText,
      },
      {
        id: 'nav-agenda',
        title: 'Agenda & Tracking',
        subtitle: 'Clics en landing, chats y compras',
        section: 'agenda',
        icon: CalendarClock,
      },
      {
        id: 'nav-performance',
        title: 'Rendimiento & ROAS',
        subtitle: 'Neto, embudo y atribución por anuncio',
        section: 'performance',
        icon: TrendingUp,
      },
      {
        id: 'nav-lines',
        title: 'Líneas propias',
        subtitle: 'WhatsApp QR, Meta Cloud y rotación',
        section: 'lines',
        icon: Smartphone,
      },
      {
        id: 'nav-agents',
        title: 'Agentes y actividad',
        subtitle: 'Operadores y auditoría en vivo',
        section: 'agents',
        icon: Users,
      },
      {
        id: 'nav-plans',
        title: 'Planes / Días',
        subtitle: 'Saldo de días de líneas y reventa',
        section: 'plans',
        icon: Layers,
      },
      {
        id: 'nav-settings',
        title: 'Configuración',
        subtitle: 'Pixel Meta CAPI, Lector IA, Evolution API y plantillas',
        section: 'settings',
        icon: Settings,
      },
      {
        id: 'nav-profile',
        title: 'Editar datos / Perfil',
        subtitle: 'Nombre, WhatsApp, email de contacto y contraseña',
        section: 'profile',
        icon: UserCog,
      },
    ];

    const chatHits = state.chats
      .filter(
        (c) =>
          !q ||
          c.clientName.toLowerCase().includes(q) ||
          c.phone.toLowerCase().includes(q) ||
          c.trackingCode.toLowerCase().includes(q) ||
          c.fbclid.toLowerCase().includes(q)
      )
      .slice(0, 4)
      .map((c) => ({
        id: c.id,
        title: c.clientName,
        subtitle: `${c.trackingCode} · ${c.phone} · ${c.adSource}`,
        section: 'inbox' as NavSection,
        targetId: c.id,
        icon: Inbox,
      }));

    const receiptHits = state.receipts
      .filter(
        (r) =>
          !q ||
          r.operationId.toLowerCase().includes(q) ||
          r.clientName.toLowerCase().includes(q) ||
          r.bank.toLowerCase().includes(q)
      )
      .slice(0, 4)
      .map((r) => ({
        id: r.id,
        title: `${r.operationId} · ${r.clientName}`,
        subtitle: `${r.amountDisplay} · ${r.bank} · Meta: ${r.metaCapiStatus}`,
        section: 'receipts' as NavSection,
        targetId: r.id,
        icon: ScanText,
      }));

    const trackingHits = state.trackingEvents
      .filter(
        (t) =>
          !q ||
          t.code.toLowerCase().includes(q) ||
          t.campaignName.toLowerCase().includes(q) ||
          t.title.toLowerCase().includes(q)
      )
      .slice(0, 3)
      .map((t) => ({
        id: t.id,
        title: `${t.code} · ${t.title}`,
        subtitle: `${t.campaignName} · ${t.timestamp}`,
        section: 'agenda' as NavSection,
        targetId: t.id,
        icon: CalendarClock,
      }));

    const sectionHits = sections.filter(
      (s) =>
        !q ||
        s.title.toLowerCase().includes(q) ||
        s.subtitle.toLowerCase().includes(q)
    );

    return { sectionHits, chatHits, receiptHits, trackingHits };
  }, [query, state]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-start justify-center pt-[11vh] px-4"
      onClick={handleClose}
    >
      <div
        className="w-full max-w-xl rounded-xl border border-white/[0.1] bg-surface-2 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="h-12 px-4 border-b border-white/[0.06] flex items-center gap-3">
          <Search className="w-4 h-4 text-gold shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar jugador, OP-, fbclid, código #A8A1... o módulo..."
            className="flex-1 bg-transparent text-[14px] text-text-1 placeholder:text-text-3 focus:outline-none"
          />
          <button
            type="button"
            onClick={handleClose}
            className="h-7 w-7 rounded-md flex items-center justify-center text-text-2 hover:bg-surface-3 hover:text-text-1"
            aria-label="Cerrar buscador"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-[400px] overflow-y-auto p-2 flex flex-col gap-3">
          {results.chatHits.length > 0 && (
            <div>
              <p className="px-2.5 py-1 text-[11px] font-medium uppercase tracking-wider text-text-3">
                Jugadores & Chats
              </p>
              {results.chatHits.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      onNavigate(item.section, item.targetId);
                      handleClose();
                    }}
                    className="w-full px-2.5 py-2 rounded-md flex items-center justify-between gap-3 hover:bg-surface-3 text-left transition-colors"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Icon className="w-4 h-4 text-gold shrink-0" />
                      <div className="min-w-0">
                        <p className="text-[13px] font-medium text-text-1 truncate">
                          {item.title}
                        </p>
                        <p className="font-mono text-[11px] text-text-2 truncate">
                          {item.subtitle}
                        </p>
                      </div>
                    </div>
                    <ArrowRight className="w-3.5 h-3.5 text-text-3 shrink-0" />
                  </button>
                );
              })}
            </div>
          )}

          {results.receiptHits.length > 0 && (
            <div>
              <p className="px-2.5 py-1 text-[11px] font-medium uppercase tracking-wider text-text-3">
                Comprobantes IA
              </p>
              {results.receiptHits.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      onNavigate(item.section, item.targetId);
                      handleClose();
                    }}
                    className="w-full px-2.5 py-2 rounded-md flex items-center justify-between gap-3 hover:bg-surface-3 text-left transition-colors"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Icon className="w-4 h-4 text-amethyst shrink-0" />
                      <div className="min-w-0">
                        <p className="text-[13px] font-medium text-text-1 truncate">
                          {item.title}
                        </p>
                        <p className="text-[12px] text-text-2 truncate">
                          {item.subtitle}
                        </p>
                      </div>
                    </div>
                    <ArrowRight className="w-3.5 h-3.5 text-text-3 shrink-0" />
                  </button>
                );
              })}
            </div>
          )}

          {results.trackingHits.length > 0 && (
            <div>
              <p className="px-2.5 py-1 text-[11px] font-medium uppercase tracking-wider text-text-3">
                Tracking & Meta Ads
              </p>
              {results.trackingHits.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      onNavigate(item.section, item.targetId);
                      handleClose();
                    }}
                    className="w-full px-2.5 py-2 rounded-md flex items-center justify-between gap-3 hover:bg-surface-3 text-left transition-colors"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Icon className="w-4 h-4 text-emerald shrink-0" />
                      <div className="min-w-0">
                        <p className="text-[13px] font-medium text-text-1 truncate">
                          {item.title}
                        </p>
                        <p className="text-[12px] text-text-2 truncate">
                          {item.subtitle}
                        </p>
                      </div>
                    </div>
                    <ArrowRight className="w-3.5 h-3.5 text-text-3 shrink-0" />
                  </button>
                );
              })}
            </div>
          )}

          {results.sectionHits.length > 0 && (
            <div>
              <p className="px-2.5 py-1 text-[11px] font-medium uppercase tracking-wider text-text-3">
                Módulos
              </p>
              {results.sectionHits.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      onNavigate(item.section);
                      handleClose();
                    }}
                    className="w-full px-2.5 py-2 rounded-md flex items-center justify-between gap-3 hover:bg-surface-3 text-left transition-colors"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Icon className="w-4 h-4 text-text-2 shrink-0" />
                      <div className="min-w-0">
                        <p className="text-[13px] font-medium text-text-1 truncate">
                          {item.title}
                        </p>
                        <p className="text-[12px] text-text-2 truncate">
                          {item.subtitle}
                        </p>
                      </div>
                    </div>
                    <ArrowRight className="w-3.5 h-3.5 text-text-3 shrink-0" />
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

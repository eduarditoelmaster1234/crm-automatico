'use client';

import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Search,
  Inbox,
  ReceiptText,
  Phone,
  Users,
  BarChart3,
  Settings,
  X,
  ArrowRight,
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

  const handleClose = React.useCallback(() => {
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
        subtitle: 'Conversaciones y ficha de clientes',
        section: 'inbox',
        icon: Inbox,
      },
      {
        id: 'nav-receipts',
        title: 'Comprobantes y auditoría IA',
        subtitle: 'Cola de revisión humana',
        section: 'receipts',
        icon: ReceiptText,
      },
      {
        id: 'nav-performance',
        title: 'Rendimiento',
        subtitle: 'KPIs, embudo y atribución por anuncio',
        section: 'performance',
        icon: BarChart3,
      },
      {
        id: 'nav-lines',
        title: 'Líneas de WhatsApp',
        subtitle: 'Estado, calidad y reconexión',
        section: 'lines',
        icon: Phone,
      },
      {
        id: 'nav-agents',
        title: 'Agentes y actividad',
        subtitle: 'Permisos y registro de eventos',
        section: 'agents',
        icon: Users,
      },
      {
        id: 'nav-settings',
        title: 'Configuración',
        subtitle: 'Lector IA, Redes, QR y Plantillas',
        section: 'settings',
        icon: Settings,
      },
    ];

    const chatHits = state.chats
      .filter(
        (c) =>
          !q ||
          c.clientName.toLowerCase().includes(q) ||
          c.phone.toLowerCase().includes(q) ||
          c.handle.toLowerCase().includes(q)
      )
      .slice(0, 4)
      .map((c) => ({
        id: c.id,
        title: c.clientName,
        subtitle: `Chat · ${c.phone} · ${c.lineName}`,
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
        subtitle: `Comprobante · ${r.amountDisplay} · ${r.bank}`,
        section: 'receipts' as NavSection,
        targetId: r.id,
        icon: ReceiptText,
      }));

    const lineHits = state.lines
      .filter(
        (l) =>
          !q ||
          l.name.toLowerCase().includes(q) ||
          l.phone.toLowerCase().includes(q)
      )
      .slice(0, 3)
      .map((l) => ({
        id: l.id,
        title: l.name,
        subtitle: `Línea · ${l.phone} · ${l.status}`,
        section: 'lines' as NavSection,
        targetId: l.id,
        icon: Phone,
      }));

    const sectionHits = sections.filter(
      (s) =>
        !q ||
        s.title.toLowerCase().includes(q) ||
        s.subtitle.toLowerCase().includes(q)
    );

    return { sectionHits, chatHits, receiptHits, lineHits };
  }, [query, state]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/70 backdrop-blur-[2px] flex items-start justify-center pt-[12vh] px-4"
      onClick={handleClose}
    >
      <div
        className="w-full max-w-xl rounded-[14px] border border-border-strong bg-surface-1 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="h-12 px-4 border-b border-border-subtle flex items-center gap-3">
          <Search className="w-4 h-4 text-text-2 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar cliente, operación OP-, línea o sección..."
            className="flex-1 bg-transparent text-[14px] text-text-1 placeholder:text-text-3 focus:outline-none"
          />
          <button
            type="button"
            onClick={handleClose}
            className="h-7 w-7 rounded-[6px] flex items-center justify-center text-text-2 hover:bg-surface-2 hover:text-text-1"
            aria-label="Cerrar buscador"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-[380px] overflow-y-auto p-2 flex flex-col gap-3">
          {results.chatHits.length > 0 && (
            <div>
              <p className="px-2.5 py-1 text-[11px] font-medium uppercase tracking-wider text-text-3">
                Chats y clientes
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
                    className="w-full px-2.5 py-2 rounded-[6px] flex items-center justify-between gap-3 hover:bg-surface-2 text-left transition-colors"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Icon className="w-4 h-4 text-accent-soft shrink-0" />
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

          {results.receiptHits.length > 0 && (
            <div>
              <p className="px-2.5 py-1 text-[11px] font-medium uppercase tracking-wider text-text-3">
                Comprobantes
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
                    className="w-full px-2.5 py-2 rounded-[6px] flex items-center justify-between gap-3 hover:bg-surface-2 text-left transition-colors"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Icon className="w-4 h-4 text-warning shrink-0" />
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

          {results.lineHits.length > 0 && (
            <div>
              <p className="px-2.5 py-1 text-[11px] font-medium uppercase tracking-wider text-text-3">
                Líneas de WhatsApp
              </p>
              {results.lineHits.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      onNavigate(item.section, item.targetId);
                      handleClose();
                    }}
                    className="w-full px-2.5 py-2 rounded-[6px] flex items-center justify-between gap-3 hover:bg-surface-2 text-left transition-colors"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Icon className="w-4 h-4 text-success shrink-0" />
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
                Secciones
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
                    className="w-full px-2.5 py-2 rounded-[6px] flex items-center justify-between gap-3 hover:bg-surface-2 text-left transition-colors"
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

          {results.chatHits.length === 0 &&
            results.receiptHits.length === 0 &&
            results.lineHits.length === 0 &&
            results.sectionHits.length === 0 && (
              <div className="py-8 text-center text-[13px] text-text-2">
                No se encontraron resultados para “{query}”.
              </div>
            )}
        </div>
      </div>
    </div>
  );
}

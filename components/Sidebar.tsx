'use client';

import React, { useState, useRef, useEffect } from 'react';
import {
  Inbox,
  ScanText,
  CalendarClock,
  TrendingUp,
  Smartphone,
  Users,
  Layers,
  Settings,
  Search,
  ChevronDown,
  PanelLeftClose,
  PanelLeftOpen,
  Check,
  Calculator,
  Crown,
} from 'lucide-react';
import {
  NavSection,
  NetworkFilter,
  RoleView,
  AgentAvailability,
} from '@/lib/types';

interface SidebarProps {
  activeSection: NavSection;
  onSelectSection: (section: NavSection) => void;
  networkFilter: NetworkFilter;
  onChangeNetwork: (network: NetworkFilter) => void;
  roleView: RoleView;
  onChangeRoleView: (role: RoleView) => void;
  availability: AgentAvailability;
  onChangeAvailability: (status: AgentAvailability) => void;
  unreadChatsCount: number;
  pendingReceiptsCount: number;
  problemLinesCount: number;
  availableDays: number;
  onOpenCommandPalette: () => void;
  onOpenRoasCalculator: () => void;
}

const NETWORK_OPTIONS: NetworkFilter[] = ['all', 'Red Principal', 'VIP Norte'];
const ROLE_OPTIONS: RoleView[] = ['Dueño', 'Superagente', 'Cajero'];
const AVAILABILITY_OPTIONS: AgentAvailability[] = [
  'Disponible',
  'Ocupado',
  'Desconectado',
];

export default function Sidebar({
  activeSection,
  onSelectSection,
  networkFilter,
  onChangeNetwork,
  roleView,
  onChangeRoleView,
  availability,
  onChangeAvailability,
  unreadChatsCount,
  pendingReceiptsCount,
  problemLinesCount,
  availableDays,
  onOpenCommandPalette,
  onOpenRoasCalculator,
}: SidebarProps) {
  const [collapsed, setCollapsed] = useState(false);
  const [networkMenuOpen, setNetworkMenuOpen] = useState(false);
  const [roleMenuOpen, setRoleMenuOpen] = useState(false);
  const [availMenuOpen, setAvailMenuOpen] = useState(false);

  const networkRef = useRef<HTMLDivElement>(null);
  const roleRef = useRef<HTMLDivElement>(null);
  const availRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (networkRef.current && !networkRef.current.contains(e.target as Node)) {
        setNetworkMenuOpen(false);
      }
      if (roleRef.current && !roleRef.current.contains(e.target as Node)) {
        setRoleMenuOpen(false);
      }
      if (availRef.current && !availRef.current.contains(e.target as Node)) {
        setAvailMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const navItems: {
    id: NavSection;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: number;
    badgeTone?: 'gold' | 'ruby' | 'amethyst';
  }[] = [
    {
      id: 'inbox',
      label: 'Bandeja de entrada',
      icon: Inbox,
      badge: unreadChatsCount > 0 ? unreadChatsCount : undefined,
      badgeTone: 'gold',
    },
    {
      id: 'receipts',
      label: 'Comprobantes IA',
      icon: ScanText,
      badge: pendingReceiptsCount > 0 ? pendingReceiptsCount : undefined,
      badgeTone: 'amethyst',
    },
    {
      id: 'agenda',
      label: 'Agenda & Tracking',
      icon: CalendarClock,
    },
    {
      id: 'performance',
      label: 'Rendimiento & ROAS',
      icon: TrendingUp,
    },
    {
      id: 'lines',
      label: 'Líneas propias',
      icon: Smartphone,
      badge: problemLinesCount > 0 ? problemLinesCount : undefined,
      badgeTone: 'ruby',
    },
    {
      id: 'agents',
      label: 'Agentes y actividad',
      icon: Users,
    },
    {
      id: 'plans',
      label: 'Planes / Días',
      icon: Layers,
    },
    {
      id: 'settings',
      label: 'Configuración',
      icon: Settings,
    },
  ];

  const networkLabel =
    networkFilter === 'all' ? 'Todas las redes' : networkFilter;

  const availDotClass =
    availability === 'Disponible'
      ? 'bg-emerald'
      : availability === 'Ocupado'
        ? 'bg-gold'
        : 'bg-text-3';

  const availTextClass =
    availability === 'Disponible'
      ? 'text-emerald'
      : availability === 'Ocupado'
        ? 'text-gold'
        : 'text-text-2';

  const currentUserName =
    roleView === 'Dueño'
      ? 'Franco Rinaldi'
      : roleView === 'Superagente'
        ? 'Carolina Méndez'
        : 'Tomás Villalba';

  const currentInitials =
    roleView === 'Dueño' ? 'FR' : roleView === 'Superagente' ? 'CM' : 'TV';

  const daysProgressPct = Math.min(100, Math.max(8, Math.round((availableDays / 30) * 100)));

  return (
    <aside
      className={`${
        collapsed ? 'w-[70px]' : 'w-[252px]'
      } shrink-0 h-screen bg-surface-1 border-r border-white/[0.06] flex flex-col justify-between transition-[width] duration-150 ease-out select-none`}
    >
      <div className="flex flex-col min-h-0 flex-1">
        {/* Brand Header */}
        <div className="h-14 px-3 border-b border-white/[0.06] flex items-center justify-between gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onSelectSection('inbox')}
            className="flex items-center gap-2.5 min-w-0 text-left focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-gold rounded-md"
          >
            <span className="h-8 w-8 shrink-0 rounded-md gold-gradient text-on-gold font-headline text-[15px] font-bold flex items-center justify-center shadow-[0_0_16px_rgba(229,185,92,0.18)]">
              <Crown className="w-4 h-4 stroke-[2.2]" />
            </span>
            {!collapsed && (
              <div className="flex flex-col leading-none min-w-0">
                <span className="font-headline text-[14px] font-semibold tracking-tight text-text-1 whitespace-nowrap">
                  Vértice <span className="text-gold">Casino</span>
                </span>
                <span className="font-mono text-[10px] tracking-wider uppercase text-text-3 mt-0.5">
                  Lounge CRM
                </span>
              </div>
            )}
          </button>
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            title={collapsed ? 'Expandir menú' : 'Colapsar menú'}
            aria-label={collapsed ? 'Expandir menú' : 'Colapsar menú'}
            className="h-7 w-7 shrink-0 rounded-md flex items-center justify-center text-text-3 hover:text-text-1 hover:bg-surface-3 transition-colors duration-150"
          >
            {collapsed ? (
              <PanelLeftOpen className="w-4 h-4" />
            ) : (
              <PanelLeftClose className="w-4 h-4" />
            )}
          </button>
        </div>

        {/* Network Switcher + Command Search */}
        {!collapsed ? (
          <div className="p-3 border-b border-white/[0.06] flex flex-col gap-2 shrink-0">
            <div ref={networkRef} className="relative">
              <button
                type="button"
                onClick={() => setNetworkMenuOpen((o) => !o)}
                className="w-full h-8 px-2.5 rounded-md border border-white/[0.08] bg-surface-2 hover:bg-surface-3 flex items-center justify-between text-left transition-colors duration-150"
              >
                <span className="flex items-center gap-2 min-w-0">
                  <span className="h-5 w-5 rounded bg-gold/15 border border-gold/25 text-gold font-mono text-[10px] font-semibold flex items-center justify-center shrink-0">
                    {networkFilter === 'all'
                      ? 'ALL'
                      : networkFilter === 'Red Principal'
                        ? 'RP'
                        : 'VN'}
                  </span>
                  <span className="text-[12px] font-medium text-text-1 truncate">
                    {networkLabel}
                  </span>
                </span>
                <ChevronDown className="w-3.5 h-3.5 text-text-2 shrink-0" />
              </button>
              {networkMenuOpen && (
                <div className="absolute left-0 right-0 top-9 z-40 rounded-lg border border-white/[0.1] bg-surface-2 py-1 shadow-2xl">
                  {NETWORK_OPTIONS.map((opt) => {
                    const label = opt === 'all' ? 'Todas las redes' : opt;
                    const active = networkFilter === opt;
                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => {
                          onChangeNetwork(opt);
                          setNetworkMenuOpen(false);
                        }}
                        className="w-full px-3 py-1.5 text-left text-[12px] font-medium flex items-center justify-between hover:bg-surface-3 text-text-1 transition-colors"
                      >
                        <span>{label}</span>
                        {active && <Check className="w-3.5 h-3.5 text-gold" />}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={onOpenCommandPalette}
              className="w-full h-8 px-2.5 rounded-md border border-white/[0.06] bg-surface-2/70 hover:bg-surface-3 hover:border-white/[0.12] flex items-center justify-between transition-colors duration-150"
            >
              <span className="flex items-center gap-2 text-text-2">
                <Search className="w-3.5 h-3.5 shrink-0" />
                <span className="text-[12px]">Buscar...</span>
              </span>
              <span className="font-mono text-[11px] text-text-3">⌘K</span>
            </button>
          </div>
        ) : (
          <div className="p-2 border-b border-white/[0.06] flex flex-col items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onOpenCommandPalette}
              title="Buscar (⌘K)"
              className="h-9 w-9 rounded-md border border-white/[0.06] bg-surface-2 hover:bg-surface-3 flex items-center justify-center text-text-2 hover:text-text-1 transition-colors"
            >
              <Search className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Primary Navigation */}
        <nav
          aria-label="Navegación principal"
          className="p-2 flex-1 overflow-y-auto flex flex-col gap-0.5"
        >
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectSection(item.id)}
                title={collapsed ? item.label : undefined}
                className={`h-9 px-2.5 rounded-md flex items-center gap-2.5 text-left transition-all duration-150 shrink-0 ${
                  isActive
                    ? 'bg-surface-3 text-text-1 border border-gold/25 shadow-[inset_0_1px_0_rgba(229,185,92,0.12)]'
                    : 'text-text-2 hover:bg-surface-2 hover:text-text-1 border border-transparent'
                } ${collapsed ? 'justify-center px-0' : ''}`}
              >
                <Icon
                  className={`w-[17px] h-[17px] shrink-0 ${
                    isActive ? 'text-gold' : 'text-text-2'
                  }`}
                />
                {!collapsed && (
                  <>
                    <span className="text-[13px] font-medium flex-1 truncate">
                      {item.label}
                    </span>
                    {item.badge !== undefined && (
                      <span
                        className={`rounded-full px-1.5 py-0.5 font-mono text-[10px] font-semibold tabular-nums shrink-0 ${
                          item.badgeTone === 'ruby'
                            ? 'bg-ruby/20 text-ruby border border-ruby/30'
                            : item.badgeTone === 'amethyst'
                              ? 'bg-amethyst/20 text-amethyst border border-amethyst/30'
                              : 'bg-gold/20 text-gold border border-gold/30'
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </>
                )}
              </button>
            );
          })}

          {!collapsed && (
            <button
              type="button"
              onClick={onOpenRoasCalculator}
              className="mt-2 h-8 px-2.5 rounded-md border border-white/[0.06] bg-surface-2/60 hover:bg-surface-3 hover:border-gold/25 flex items-center gap-2 text-text-2 hover:text-gold transition-colors duration-150 shrink-0"
            >
              <Calculator className="w-4 h-4 shrink-0" />
              <span className="text-[12px] font-medium truncate">
                Calculadora ROAS
              </span>
            </button>
          )}
        </nav>
      </div>

      {/* Bottom: Available Line-Days + Operator Profile */}
      <div className="p-3 border-t border-white/[0.06] flex flex-col gap-2.5 shrink-0">
        {!collapsed && (
          <div className="rounded-lg border border-white/[0.06] bg-surface-2 p-2.5 flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-medium text-text-2">
                Días disponibles
              </span>
              <span className="font-headline text-[14px] font-semibold text-gold tabular-nums">
                {availableDays}
              </span>
            </div>
            <div className="h-1 w-full rounded-full bg-surface-3 overflow-hidden">
              <div
                className="h-full rounded-full gold-gradient transition-all duration-300"
                style={{ width: `${daysProgressPct}%` }}
              />
            </div>
            <button
              type="button"
              onClick={() => onSelectSection('plans')}
              className="w-full h-7 rounded-md border border-white/[0.08] bg-surface-3 hover:border-gold/30 hover:text-gold text-[12px] font-medium text-text-1 transition-colors duration-150"
            >
              Cargar días
            </button>
          </div>
        )}

        <div
          ref={availRef}
          className={`relative flex items-center ${
            collapsed ? 'justify-center' : 'gap-2.5'
          }`}
        >
          <button
            type="button"
            onClick={() => setAvailMenuOpen((o) => !o)}
            className="h-8 w-8 shrink-0 rounded-full bg-surface-3 border border-gold/30 flex items-center justify-center font-headline text-[12px] font-semibold text-gold hover:border-gold transition-colors"
            title={`${currentUserName} · ${availability}`}
          >
            {currentInitials}
          </button>
          {!collapsed && (
            <div className="min-w-0 flex-1">
              <p className="text-[12px] font-medium text-text-1 truncate">
                {currentUserName}
              </p>
              <button
                type="button"
                onClick={() => setAvailMenuOpen((o) => !o)}
                className={`text-[11px] font-medium ${availTextClass} flex items-center gap-1.5 hover:opacity-85 transition-opacity`}
              >
                <span className={`h-1.5 w-1.5 rounded-full ${availDotClass}`} />
                <span>{availability}</span>
              </button>
            </div>
          )}
          {availMenuOpen && (
            <div className="absolute bottom-10 left-0 w-44 z-40 rounded-lg border border-white/[0.1] bg-surface-2 py-1 shadow-2xl">
              {AVAILABILITY_OPTIONS.map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => {
                    onChangeAvailability(st);
                    setAvailMenuOpen(false);
                  }}
                  className="w-full px-3 py-1.5 text-left text-[12px] flex items-center justify-between hover:bg-surface-3 text-text-1"
                >
                  <span className="flex items-center gap-2">
                    <span
                      className={`h-2 w-2 rounded-full ${
                        st === 'Disponible'
                          ? 'bg-emerald'
                          : st === 'Ocupado'
                            ? 'bg-gold'
                            : 'bg-text-3'
                      }`}
                    />
                    {st}
                  </span>
                  {availability === st && (
                    <Check className="w-3.5 h-3.5 text-gold" />
                  )}
                </button>
              ))}
            </div>
          )}
        </div>

        {!collapsed && (
          <div ref={roleRef} className="relative">
            <button
              type="button"
              onClick={() => setRoleMenuOpen((o) => !o)}
              className="w-full h-7 px-2.5 rounded-md border border-white/[0.06] bg-surface-2 hover:bg-surface-3 flex items-center justify-between transition-colors"
            >
              <span className="text-[11px] font-medium text-text-2 truncate">
                Rol: <span className="text-text-1">{roleView}</span>
              </span>
              <ChevronDown className="w-3.5 h-3.5 text-text-2 shrink-0" />
            </button>
            {roleMenuOpen && (
              <div className="absolute bottom-8 left-0 right-0 z-40 rounded-lg border border-white/[0.1] bg-surface-2 py-1 shadow-2xl">
                {ROLE_OPTIONS.map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => {
                      onChangeRoleView(r);
                      setRoleMenuOpen(false);
                    }}
                    className="w-full px-2.5 py-1.5 text-left text-[12px] font-medium flex items-center justify-between hover:bg-surface-3 text-text-1"
                  >
                    <span>{r}</span>
                    {roleView === r && (
                      <Check className="w-3.5 h-3.5 text-gold" />
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </aside>
  );
}

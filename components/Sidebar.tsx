'use client';

import React, { useState, useRef, useEffect } from 'react';
import {
  Inbox,
  ReceiptText,
  BarChart3,
  Phone,
  Users,
  Settings,
  Search,
  ChevronDown,
  PanelLeftClose,
  PanelLeftOpen,
  Check,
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
  pendingReceiptsCount: number;
  problemLinesCount: number;
  onOpenCommandPalette: () => void;
}

const NETWORK_OPTIONS: NetworkFilter[] = ['all', 'Red principal', 'Z1'];
const ROLE_OPTIONS: RoleView[] = ['Dueño', 'Superagente', 'Agente / Cajero'];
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
  pendingReceiptsCount,
  problemLinesCount,
  onOpenCommandPalette,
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
    badgeTone?: 'accent' | 'danger';
  }[] = [
    { id: 'inbox', label: 'Bandeja de entrada', icon: Inbox },
    {
      id: 'receipts',
      label: 'Comprobantes',
      icon: ReceiptText,
      badge: pendingReceiptsCount > 0 ? pendingReceiptsCount : undefined,
      badgeTone: 'accent',
    },
    { id: 'performance', label: 'Rendimiento', icon: BarChart3 },
    {
      id: 'lines',
      label: 'Líneas de WhatsApp',
      icon: Phone,
      badge: problemLinesCount > 0 ? problemLinesCount : undefined,
      badgeTone: 'danger',
    },
    { id: 'agents', label: 'Agentes y actividad', icon: Users },
    { id: 'settings', label: 'Configuración', icon: Settings },
  ];

  const networkLabel =
    networkFilter === 'all' ? 'Todas las redes' : networkFilter;

  const availDotClass =
    availability === 'Disponible'
      ? 'bg-success'
      : availability === 'Ocupado'
        ? 'bg-warning'
        : 'bg-text-3';

  const availTextClass =
    availability === 'Disponible'
      ? 'text-success'
      : availability === 'Ocupado'
        ? 'text-warning'
        : 'text-text-2';

  const currentUserName =
    roleView === 'Dueño'
      ? 'Franco Rinaldi'
      : roleView === 'Superagente'
        ? 'Carolina Méndez'
        : 'Tomás Villalba';

  const currentInitials =
    roleView === 'Dueño' ? 'FR' : roleView === 'Superagente' ? 'CM' : 'TV';

  return (
    <aside
      className={`${
        collapsed ? 'w-[68px]' : 'w-[240px]'
      } shrink-0 min-h-screen bg-surface-1 border-r border-border-subtle flex flex-col justify-between transition-[width] duration-150 ease-out select-none`}
    >
      <div>
        {/* Brand Header */}
        <div className="h-14 px-3 border-b border-border-subtle flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => onSelectSection('inbox')}
            className="flex items-center gap-2 min-w-0 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-[6px]"
          >
            <span className="h-8 w-8 shrink-0 rounded-[6px] bg-accent text-on-accent font-headline text-[16px] font-semibold flex items-center justify-center">
              V
            </span>
            {!collapsed && (
              <>
                <span className="font-headline text-[16px] font-semibold text-text-1 whitespace-nowrap">
                  Vértice
                </span>
                <span className="rounded-[6px] bg-surface-3 px-1.5 py-0.5 font-label text-[11px] font-medium text-text-2 whitespace-nowrap">
                  CRM
                </span>
              </>
            )}
          </button>
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            title={collapsed ? 'Expandir barra lateral' : 'Colapsar barra lateral'}
            aria-label={collapsed ? 'Expandir barra lateral' : 'Colapsar barra lateral'}
            className="h-7 w-7 shrink-0 rounded-[6px] flex items-center justify-center text-text-3 hover:text-text-1 hover:bg-surface-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            {collapsed ? (
              <PanelLeftOpen className="w-[17px] h-[17px]" />
            ) : (
              <PanelLeftClose className="w-[17px] h-[17px]" />
            )}
          </button>
        </div>

        {/* Network Switcher + Command Search */}
        {!collapsed ? (
          <div className="p-3 border-b border-border-subtle flex flex-col gap-2">
            <div ref={networkRef} className="relative">
              <button
                type="button"
                onClick={() => setNetworkMenuOpen((o) => !o)}
                className="w-full h-8 px-2.5 rounded-[6px] border border-border-strong bg-surface-2 hover:bg-surface-3 flex items-center justify-between text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <span className="font-label text-[12px] font-medium text-text-1 truncate">
                  {networkLabel}
                </span>
                <ChevronDown className="w-3.5 h-3.5 text-text-2 shrink-0" />
              </button>
              {networkMenuOpen && (
                <div className="absolute left-0 right-0 top-9 z-30 rounded-[8px] border border-border-strong bg-surface-2 py-1 shadow-xl">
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
                        className="w-full px-2.5 py-1.5 text-left text-[12px] font-medium flex items-center justify-between hover:bg-surface-3 text-text-1 transition-colors"
                      >
                        <span>{label}</span>
                        {active && <Check className="w-3.5 h-3.5 text-accent-soft" />}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={onOpenCommandPalette}
              className="w-full h-8 px-2.5 rounded-[6px] border border-border-subtle bg-surface-2 hover:border-border-strong flex items-center justify-between transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              <span className="flex items-center gap-2 text-text-2">
                <Search className="w-3.5 h-3.5 shrink-0" />
                <span className="font-label text-[12px] font-medium">Buscar...</span>
              </span>
              <span className="font-mono text-[11px] font-medium text-text-2">
                ⌘K
              </span>
            </button>
          </div>
        ) : (
          <div className="p-2 border-b border-border-subtle flex flex-col items-center gap-2">
            <button
              type="button"
              onClick={onOpenCommandPalette}
              title="Buscar (⌘K)"
              className="h-9 w-9 rounded-[6px] border border-border-subtle bg-surface-2 hover:border-border-strong flex items-center justify-center text-text-2 hover:text-text-1 transition-colors"
            >
              <Search className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Primary Navigation */}
        <nav aria-label="Navegación principal" className="p-2 flex flex-col gap-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectSection(item.id)}
                title={collapsed ? item.label : undefined}
                className={`h-9 px-2.5 rounded-[6px] flex items-center gap-2.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                  isActive
                    ? 'bg-surface-3 border-l-2 border-accent text-text-1'
                    : 'text-text-2 hover:bg-surface-2 hover:text-text-1 border-l-2 border-transparent'
                } ${collapsed ? 'justify-center px-0' : ''}`}
              >
                <Icon
                  className={`w-[17px] h-[17px] shrink-0 ${
                    isActive ? 'text-accent-soft' : 'text-text-2'
                  }`}
                />
                {!collapsed && (
                  <>
                    <span className="font-label text-[13px] font-medium flex-1 truncate">
                      {item.label}
                    </span>
                    {item.badge !== undefined && (
                      <span
                        className={`rounded-full px-2 py-0.5 font-label text-[11px] font-medium tabular-nums shrink-0 ${
                          item.badgeTone === 'danger'
                            ? 'bg-danger text-on-danger'
                            : 'bg-accent text-on-accent'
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
        </nav>
      </div>

      {/* Footer User & Role Switcher */}
      <div className="p-3 border-t border-border-subtle flex flex-col gap-2">
        <div
          ref={availRef}
          className={`relative flex items-center ${
            collapsed ? 'justify-center' : 'gap-2.5'
          }`}
        >
          <button
            type="button"
            onClick={() => setAvailMenuOpen((o) => !o)}
            className="h-8 w-8 shrink-0 rounded-full bg-surface-3 border border-border-strong flex items-center justify-center font-headline text-[12px] font-semibold text-accent-soft hover:border-accent transition-colors"
            title={`${currentUserName} · ${availability}`}
          >
            {currentInitials}
          </button>
          {!collapsed && (
            <div className="min-w-0 flex-1">
              <p className="font-label text-[12px] font-medium text-text-1 truncate">
                {currentUserName}
              </p>
              <button
                type="button"
                onClick={() => setAvailMenuOpen((o) => !o)}
                className={`font-label text-[12px] font-medium ${availTextClass} flex items-center gap-1.5 hover:opacity-85 transition-opacity`}
              >
                <span className={`h-2 w-2 rounded-full ${availDotClass}`} />
                <span>{availability}</span>
              </button>
            </div>
          )}
          {availMenuOpen && (
            <div className="absolute bottom-10 left-0 w-44 z-30 rounded-[8px] border border-border-strong bg-surface-2 py-1 shadow-xl">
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
                          ? 'bg-success'
                          : st === 'Ocupado'
                            ? 'bg-warning'
                            : 'bg-text-3'
                      }`}
                    />
                    {st}
                  </span>
                  {availability === st && (
                    <Check className="w-3.5 h-3.5 text-accent-soft" />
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
              className="w-full h-7 px-2.5 rounded-[6px] border border-border-strong bg-surface-2 hover:bg-surface-3 flex items-center justify-between transition-colors"
            >
              <span className="font-label text-[12px] font-medium text-text-2 truncate">
                Ver como: <span className="text-text-1">{roleView}</span>
              </span>
              <ChevronDown className="w-3.5 h-3.5 text-text-2 shrink-0" />
            </button>
            {roleMenuOpen && (
              <div className="absolute bottom-8 left-0 right-0 z-30 rounded-[8px] border border-border-strong bg-surface-2 py-1 shadow-xl">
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
                      <Check className="w-3.5 h-3.5 text-accent-soft" />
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

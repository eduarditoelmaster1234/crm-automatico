'use client';

import React, { useState, useMemo, useRef, useEffect } from 'react';
import {
  Search,
  ChevronDown,
  Crown,
  CreditCard,
  Paperclip,
  FileText,
  Send,
  Plus,
  X,
  Check,
  Sparkles,
  Megaphone,
  Radio,
} from 'lucide-react';
import {
  ChatItem,
  NetworkFilter,
  RoleView,
  WhatsAppTemplate,
} from '@/lib/types';
import { formatMoney } from '@/lib/seed-data';

type InboxFilterTab = 'Todos' | 'Sin responder' | 'No leídos' | 'Cargas' | 'VIP';

interface InboxViewProps {
  chats: ChatItem[];
  selectedChatId: string;
  onSelectChat: (chatId: string) => void;
  networkFilter: NetworkFilter;
  roleView: RoleView;
  currency: 'ARS' | 'USD';
  usdRate: number;
  templates: WhatsAppTemplate[];
  onSendMessage: (chatId: string, text: string) => void;
  onSimulateAttachment: (chatId: string) => void;
  onRegisterCharge: (
    chatId: string,
    amount: number,
    bonusPct: number,
    bank: string,
    operationId: string,
    sendMetaPurchase: boolean
  ) => void;
  onAddNote: (chatId: string, text: string) => void;
  onToggleVip: (chatId: string) => void;
  onAddTag: (chatId: string, tag: string) => void;
  onRemoveTag: (chatId: string, tag: string) => void;
  onOpenReceiptDetail: (receiptId: string) => void;
}

export default function InboxView({
  chats,
  selectedChatId,
  onSelectChat,
  networkFilter,
  roleView,
  currency,
  usdRate,
  templates,
  onSendMessage,
  onSimulateAttachment,
  onRegisterCharge,
  onAddNote,
  onToggleVip,
  onAddTag,
  onRemoveTag,
  onOpenReceiptDetail,
}: InboxViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<InboxFilterTab>('Todos');
  const [lineFilter, setLineFilter] = useState<string>('Todas las líneas');
  const [onlyMine, setOnlyMine] = useState(false);

  const [composerText, setComposerText] = useState('');
  const [showTemplates, setShowTemplates] = useState(false);

  // Quick charge drawer
  const [chargeDrawerOpen, setChargeDrawerOpen] = useState(false);
  const [chargeAmount, setChargeAmount] = useState('45000');
  const [chargeBonusPct, setChargeBonusPct] = useState('15');
  const [chargeBank, setChargeBank] = useState('Banco del Sur');
  const [chargeOpId, setChargeOpId] = useState('OP-780912');
  const [sendMetaPurchase, setSendMetaPurchase] = useState(true);

  const [newNoteText, setNewNoteText] = useState('');
  const [addingNote, setAddingNote] = useState(false);
  const [newTagText, setNewTagText] = useState('');
  const [addingTag, setAddingTag] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const currentAgentName =
    roleView === 'Dueño'
      ? 'Franco Rinaldi'
      : roleView === 'Superagente'
        ? 'Carolina Méndez'
        : 'Tomás Villalba';

  const roleScopedChats = useMemo(() => {
    let list = chats;
    if (networkFilter !== 'all') {
      list = list.filter((c) => c.network === networkFilter);
    }
    if (roleView === 'Cajero') {
      const allowed = [
        'Sala 01 · +5493562619497',
        'Sala 02 · +5493562672074',
      ];
      list = list.filter((c) => allowed.includes(c.lineName));
    }
    return list;
  }, [chats, networkFilter, roleView]);

  const availableLines = useMemo(() => {
    const set = new Set(roleScopedChats.map((c) => c.lineName));
    return ['Todas las líneas', ...Array.from(set)];
  }, [roleScopedChats]);

  const counts = useMemo(() => {
    return {
      Todos: roleScopedChats.length,
      'Sin responder': roleScopedChats.filter((c) => c.unanswered).length,
      'No leídos': roleScopedChats.filter((c) => c.unreadCount > 0).length,
      Cargas: roleScopedChats.filter((c) => c.hasCharge).length,
      VIP: roleScopedChats.filter((c) => c.isVip).length,
    };
  }, [roleScopedChats]);

  const filteredChats = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return roleScopedChats.filter((chat) => {
      if (activeTab === 'Sin responder' && !chat.unanswered) return false;
      if (activeTab === 'No leídos' && chat.unreadCount === 0) return false;
      if (activeTab === 'Cargas' && !chat.hasCharge) return false;
      if (activeTab === 'VIP' && !chat.isVip) return false;
      if (lineFilter !== 'Todas las líneas' && chat.lineName !== lineFilter)
        return false;
      if (onlyMine && chat.assignedAgent !== currentAgentName) return false;
      if (
        q &&
        !chat.clientName.toLowerCase().includes(q) &&
        !chat.phone.toLowerCase().includes(q) &&
        !chat.trackingCode.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [
    roleScopedChats,
    activeTab,
    lineFilter,
    onlyMine,
    currentAgentName,
    searchQuery,
  ]);

  const selectedChat = useMemo(() => {
    return (
      chats.find((c) => c.id === selectedChatId) ||
      filteredChats[0] ||
      roleScopedChats[0] ||
      chats[0]
    );
  }, [chats, selectedChatId, filteredChats, roleScopedChats]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [selectedChat?.id, selectedChat?.messages.length]);

  const handleComposerChange = (val: string) => {
    setComposerText(val);
    if (val.startsWith('/')) {
      setShowTemplates(true);
    } else if (showTemplates && !val.includes('/')) {
      setShowTemplates(false);
    }
  };

  const handleSend = () => {
    if (!selectedChat || !composerText.trim()) return;
    onSendMessage(selectedChat.id, composerText.trim());
    setComposerText('');
    setShowTemplates(false);
  };

  const handleSubmitCharge = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedChat) return;
    const numeric = parseInt(chargeAmount.replace(/\D/g, ''), 10);
    const bonus = parseInt(chargeBonusPct.replace(/\D/g, ''), 10) || 0;
    if (!numeric || numeric <= 0) return;
    onRegisterCharge(
      selectedChat.id,
      numeric,
      bonus,
      chargeBank,
      chargeOpId.trim() || `OP-${Math.floor(781000 + Math.random() * 8999)}`,
      sendMetaPurchase
    );
    setChargeDrawerOpen(false);
  };

  const handleSubmitNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedChat || !newNoteText.trim()) return;
    onAddNote(selectedChat.id, newNoteText.trim());
    setNewNoteText('');
    setAddingNote(false);
  };

  const handleSubmitTag = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedChat || !newTagText.trim()) return;
    onAddTag(selectedChat.id, newTagText.trim());
    setNewTagText('');
    setAddingTag(false);
  };

  const statusTone = (status: ChatItem['status']) => {
    if (status === 'En atención') return 'text-gold bg-gold/10 border-gold/25';
    if (status === 'Nuevo')
      return 'text-amethyst bg-amethyst/15 border-amethyst/30';
    if (status === 'Pendiente')
      return 'text-amber bg-amber/10 border-amber/25';
    return 'text-emerald bg-emerald/15 border-emerald/25';
  };

  const adBadgeTone = (src: ChatItem['adSource']) => {
    if (src === 'IG Reels') return 'text-gold/90';
    if (src === 'FB Ads') return 'text-emerald';
    return 'text-text-2';
  };

  return (
    <div className="flex-1 min-w-0 h-screen overflow-hidden grid grid-cols-1 lg:grid-cols-12">
      {/* Columna 1: Lista de chats */}
      <section className="lg:col-span-4 h-screen overflow-hidden border-r border-white/[0.06] bg-surface-1 flex flex-col">
        <div className="p-3.5 border-b border-white/[0.06] flex flex-col gap-2.5 shrink-0">
          <div className="flex items-center justify-between">
            <h1 className="font-headline text-[16px] font-semibold text-text-1 tracking-tight">
              Bandeja de entrada
            </h1>
            <span className="text-[12px] font-medium text-text-2 tabular-nums">
              {filteredChats.length} chats
            </span>
          </div>

          <div className="h-8 px-2.5 rounded-md border border-white/[0.08] bg-surface-2 flex items-center gap-2 focus-within:border-gold/50 transition-colors">
            <Search className="w-3.5 h-3.5 text-text-2 shrink-0" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar nombre, teléfono o #código..."
              className="flex-1 bg-transparent text-[13px] text-text-1 placeholder:text-text-3 focus:outline-none min-w-0"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="text-text-3 hover:text-text-1"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap gap-1">
            {(
              ['Todos', 'Sin responder', 'No leídos', 'Cargas', 'VIP'] as InboxFilterTab[]
            ).map((tab) => {
              const active = activeTab === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setActiveTab(tab)}
                  className={`rounded-md px-2 py-1 text-[11px] font-medium tabular-nums transition-all duration-150 whitespace-nowrap shrink-0 ${
                    active
                      ? 'gold-gradient text-on-gold font-semibold'
                      : 'border border-white/[0.06] bg-surface-2 text-text-2 hover:text-text-1 hover:bg-surface-3'
                  }`}
                >
                  {tab} {counts[tab]}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            <div className="relative flex-1 min-w-0">
              <select
                value={lineFilter}
                onChange={(e) => setLineFilter(e.target.value)}
                aria-label="Filtrar por línea"
                className="w-full h-7 pl-2.5 pr-7 rounded-md border border-white/[0.08] bg-surface-2 text-[12px] font-medium text-text-1 appearance-none focus:outline-none focus:border-gold/50 truncate"
              >
                {availableLines.map((line) => (
                  <option key={line} value={line} className="bg-surface-2">
                    {line}
                  </option>
                ))}
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-text-2 pointer-events-none absolute right-2 top-1/2 -translate-y-1/2" />
            </div>

            <button
              type="button"
              onClick={() => setOnlyMine((v) => !v)}
              className={`h-7 px-2.5 rounded-md border text-[12px] font-medium transition-colors whitespace-nowrap shrink-0 ${
                onlyMine
                  ? 'border-gold/40 bg-gold/15 text-gold'
                  : 'border-white/[0.08] bg-surface-2 text-text-2 hover:text-text-1'
              }`}
            >
              Solo míos
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto divide-y divide-white/[0.05]">
          {filteredChats.length === 0 ? (
            <div className="p-8 text-center flex flex-col items-center gap-2">
              <p className="text-[13px] font-medium text-text-1">
                Sin conversaciones en este filtro
              </p>
              <button
                type="button"
                onClick={() => {
                  setActiveTab('Todos');
                  setLineFilter('Todas las líneas');
                  setOnlyMine(false);
                  setSearchQuery('');
                }}
                className="px-3 py-1.5 rounded-md border border-white/[0.08] bg-surface-2 text-[12px] text-text-1 hover:bg-surface-3"
              >
                Limpiar filtros
              </button>
            </div>
          ) : (
            filteredChats.map((chat) => {
              const isSelected = selectedChat?.id === chat.id;
              return (
                <button
                  key={chat.id}
                  type="button"
                  onClick={() => onSelectChat(chat.id)}
                  className={`w-full p-3 flex items-start gap-2.5 text-left transition-colors duration-150 ${
                    isSelected
                      ? 'bg-surface-2 border-l-2 border-gold'
                      : 'hover:bg-surface-2/60 border-l-2 border-transparent'
                  }`}
                >
                  <span
                    className={`h-9 w-9 shrink-0 rounded-full bg-surface-3 border flex items-center justify-center font-headline text-[12px] font-semibold ${
                      chat.isVip
                        ? 'border-gold/45 text-gold'
                        : 'border-white/[0.1] text-text-1'
                    }`}
                  >
                    {chat.initials}
                  </span>
                  <div className="min-w-0 flex-1 flex flex-col gap-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[13px] font-medium text-text-1 truncate flex items-center gap-1.5">
                        <span className="truncate">{chat.clientName}</span>
                        {chat.isVip && (
                          <Crown className="w-3.5 h-3.5 text-gold shrink-0" />
                        )}
                      </span>
                      <span className="text-[11px] font-medium text-text-2 tabular-nums shrink-0">
                        {chat.lastTime}
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-2">
                      <p className="text-[12px] text-text-2 truncate">
                        {chat.lastMessage}
                      </p>
                      {chat.unreadCount > 0 && (
                        <span className="rounded-full gold-gradient px-1.5 py-0.5 font-mono text-[10px] font-bold text-on-gold tabular-nums shrink-0">
                          {chat.unreadCount}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2 min-w-0 text-[11px]">
                      <span
                        className={`rounded px-1.5 py-0.5 border font-medium whitespace-nowrap shrink-0 ${statusTone(
                          chat.status
                        )}`}
                      >
                        {chat.status}
                      </span>
                      <span
                        className={`font-medium whitespace-nowrap shrink-0 ${adBadgeTone(
                          chat.adSource
                        )}`}
                      >
                        {chat.adSource}
                      </span>
                      <span className="font-mono text-text-3 truncate">
                        {chat.trackingCode}
                      </span>
                    </div>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </section>

      {/* Columna 2: Hilo de conversación */}
      <section className="lg:col-span-5 h-screen overflow-hidden border-r border-white/[0.06] bg-canvas flex flex-col">
        {selectedChat ? (
          <>
            <header className="px-4 py-3 border-b border-white/[0.06] bg-surface-1 flex items-center justify-between gap-3 shrink-0">
              <div className="flex items-center gap-2.5 min-w-0">
                <span
                  className={`h-9 w-9 shrink-0 rounded-full bg-surface-3 border flex items-center justify-center font-headline text-[12px] font-semibold ${
                    selectedChat.isVip
                      ? 'border-gold/50 text-gold'
                      : 'border-white/[0.1] text-text-1'
                  }`}
                >
                  {selectedChat.initials}
                </span>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h2 className="font-headline text-[15px] font-semibold text-text-1 truncate">
                      {selectedChat.clientName}
                    </h2>
                    {selectedChat.isVip && (
                      <span className="rounded px-1.5 py-0.5 bg-gold/15 border border-gold/30 text-[10px] font-semibold text-gold shrink-0">
                        VIP
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2 text-[11px] text-text-2 truncate">
                    <span className="inline-flex items-center gap-1 text-emerald shrink-0">
                      <Radio className="w-3 h-3" />
                      Línea activa
                    </span>
                    <span className="text-text-3">·</span>
                    <span className="truncate">{selectedChat.campaignName}</span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  setChargeAmount('45000');
                  setChargeOpId(
                    `OP-${Math.floor(781000 + Math.random() * 8999)}`
                  );
                  setChargeDrawerOpen(true);
                }}
                className="inline-flex h-8 items-center justify-center gap-1.5 rounded-md gold-gradient px-3 text-on-gold text-[12px] font-semibold shadow-[0_0_20px_rgba(229,185,92,0.16)] transition-all duration-150 whitespace-nowrap shrink-0"
              >
                <CreditCard className="w-3.5 h-3.5" />
                <span>Cargar saldo</span>
              </button>
            </header>

            <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-3">
              <div className="flex justify-center">
                <span className="rounded-full border border-white/[0.06] bg-surface-2 px-3 py-0.5 text-[11px] font-medium text-text-2">
                  Hoy · {selectedChat.lineName}
                </span>
              </div>

              {selectedChat.messages.map((msg) => {
                const isAgent = msg.sender === 'agent';
                return (
                  <div
                    key={msg.id}
                    className={`flex ${isAgent ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`${
                        msg.receiptEmbed ? 'max-w-[86%]' : 'max-w-[78%]'
                      } rounded-xl p-3 flex flex-col gap-2 ${
                        isAgent
                          ? 'border border-gold/20 bg-surface-3'
                          : 'border border-white/[0.07] bg-surface-2'
                      }`}
                    >
                      <p className="text-[13px] leading-[19px] text-text-1 whitespace-pre-wrap">
                        {msg.text}
                      </p>

                      {msg.receiptEmbed && (
                        <div className="rounded-lg border border-white/[0.08] bg-surface-1 p-2.5 flex items-center justify-between gap-3">
                          <div className="flex items-center gap-2.5 min-w-0">
                            <div className="h-10 w-11 shrink-0 rounded-md border border-gold/25 bg-surface-2 flex flex-col items-center justify-center">
                              <span className="font-headline text-[12px] font-semibold text-gold tabular-nums">
                                {msg.receiptEmbed.amountLabel}
                              </span>
                            </div>
                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5">
                                <span className="text-[12px] font-semibold text-text-1 tabular-nums truncate">
                                  {msg.receiptEmbed.statusLabel}
                                </span>
                                <span className="inline-flex items-center gap-0.5 rounded px-1.5 py-0.5 bg-amethyst/15 border border-amethyst/30 text-[10px] font-medium text-amethyst shrink-0">
                                  <Sparkles className="w-2.5 h-2.5" />
                                  {msg.receiptEmbed.aiConfidence}%
                                </span>
                              </div>
                              <p className="font-mono text-[11px] text-text-2 truncate mt-0.5">
                                {msg.receiptEmbed.bank} ·{' '}
                                {msg.receiptEmbed.operationId}
                              </p>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              onOpenReceiptDetail(msg.receiptEmbed!.receiptId)
                            }
                            className="rounded-md border border-white/[0.1] bg-surface-2 hover:bg-surface-3 hover:border-gold/30 px-2.5 py-1.5 text-[11px] font-medium text-text-1 whitespace-nowrap shrink-0 transition-colors"
                          >
                            Auditar / Ver
                          </button>
                        </div>
                      )}

                      <span
                        className={`text-[11px] self-end tabular-nums ${
                          isAgent ? 'text-gold/80' : 'text-text-3'
                        }`}
                      >
                        {msg.timestamp}
                        {isAgent && msg.readStatus ? ` · ${msg.readStatus}` : ''}
                      </span>
                    </div>
                  </div>
                );
              })}
              <div ref={messagesEndRef} />
            </div>

            <footer className="relative p-3 border-t border-white/[0.06] bg-surface-1 flex flex-col gap-2 shrink-0">
              {showTemplates && (
                <div className="absolute bottom-full left-3 right-3 mb-2 rounded-xl border border-white/[0.1] bg-surface-2 p-2 shadow-2xl z-30">
                  <div className="flex items-center justify-between px-2 pb-1.5 border-b border-white/[0.06]">
                    <span className="text-[11px] font-medium uppercase tracking-wider text-gold">
                      Plantillas rápidas (Atajo /)
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowTemplates(false)}
                      className="text-text-3 hover:text-text-1"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="mt-1 flex flex-col gap-1 max-h-48 overflow-y-auto">
                    {templates.map((tpl) => (
                      <button
                        key={tpl.id}
                        type="button"
                        onClick={() => {
                          setComposerText(tpl.content);
                          setShowTemplates(false);
                        }}
                        className="w-full px-2.5 py-2 rounded-md hover:bg-surface-3 text-left flex items-start justify-between gap-3 transition-colors"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-[11px] text-gold">
                              {tpl.shortcut}
                            </span>
                            <span className="text-[12px] font-medium text-text-1">
                              {tpl.name}
                            </span>
                          </div>
                          <p className="text-[12px] text-text-2 truncate mt-0.5">
                            {tpl.content}
                          </p>
                        </div>
                        <span className="text-[11px] text-text-3 shrink-0">
                          {tpl.category}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="rounded-lg border border-white/[0.08] bg-surface-2 p-2.5 focus-within:border-gold/40 transition-colors">
                <textarea
                  rows={2}
                  value={composerText}
                  onChange={(e) => handleComposerChange(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleSend();
                    }
                  }}
                  placeholder="Escribí un mensaje o / para plantilla rápida (Enter envía)..."
                  className="w-full resize-none bg-transparent text-[13px] text-text-1 placeholder:text-text-3 focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => onSimulateAttachment(selectedChat.id)}
                    className="inline-flex items-center gap-1.5 text-[12px] font-medium text-text-2 hover:text-text-1 transition-colors"
                  >
                    <Paperclip className="w-3.5 h-3.5" />
                    <span>Simular comprobante</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowTemplates((v) => !v)}
                    className="inline-flex items-center gap-1.5 text-[12px] font-medium text-text-2 hover:text-gold transition-colors"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>Plantilla (/)</span>
                  </button>
                </div>
                <button
                  type="button"
                  onClick={handleSend}
                  disabled={!composerText.trim()}
                  className="h-8 px-3.5 rounded-md gold-gradient disabled:opacity-35 text-on-gold text-[12px] font-semibold inline-flex items-center gap-1.5 transition-all"
                >
                  <span>Enviar</span>
                  <Send className="w-3.5 h-3.5" />
                </button>
              </div>
            </footer>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-text-2 text-[13px]">
            Seleccioná una conversación para atender al jugador.
          </div>
        )}
      </section>

      {/* Columna 3: Ficha del cliente */}
      <aside className="lg:col-span-3 h-screen overflow-y-auto bg-surface-1 flex flex-col divide-y divide-white/[0.06]">
        {selectedChat && (
          <>
            <div className="p-4 flex flex-col gap-3">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <h3 className="font-headline text-[15px] font-semibold text-text-1 truncate">
                    {selectedChat.clientName}
                  </h3>
                  <p className="text-[12px] text-text-2 tabular-nums mt-0.5">
                    {selectedChat.handle} · {selectedChat.phone}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onToggleVip(selectedChat.id)}
                  className={`rounded-md px-2 py-1 text-[11px] font-semibold shrink-0 transition-colors ${
                    selectedChat.isVip
                      ? 'gold-gradient text-on-gold'
                      : 'border border-white/[0.1] bg-surface-2 text-text-2 hover:text-text-1'
                  }`}
                >
                  {selectedChat.isVip ? 'VIP' : 'Hacer VIP'}
                </button>
              </div>

              {/* Atribución Meta / Campaña */}
              <div className="rounded-lg border border-white/[0.06] bg-surface-2 p-2.5 flex flex-col gap-1.5">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-text-2 flex items-center gap-1">
                    <Megaphone className="w-3 h-3 text-gold" />
                    Campaña origen
                  </span>
                  <span className="font-mono text-emerald">
                    {selectedChat.trackingCode}
                  </span>
                </div>
                <p className="text-[12px] font-medium text-text-1 truncate">
                  {selectedChat.campaignName}
                </p>
                <div className="flex items-center justify-between text-[11px] pt-1 border-t border-white/[0.05]">
                  <span className="text-text-3">fbclid</span>
                  <span className="font-mono text-[10px] text-text-2 truncate max-w-[165px]">
                    {selectedChat.fbclid}
                  </span>
                </div>
              </div>

              {/* Tags */}
              <div className="flex flex-wrap gap-1.5 items-center">
                {selectedChat.tags.map((tag) => (
                  <span
                    key={tag}
                    className={`rounded-md bg-surface-3 border border-white/[0.06] px-2 py-0.5 text-[11px] font-medium inline-flex items-center gap-1 ${
                      tag === 'VIP' || tag === 'High Roller'
                        ? 'text-gold border-gold/25'
                        : 'text-text-2'
                    }`}
                  >
                    {tag}
                    <button
                      type="button"
                      onClick={() => onRemoveTag(selectedChat.id, tag)}
                      className="text-text-3 hover:text-text-1"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}

                {addingTag ? (
                  <form
                    onSubmit={handleSubmitTag}
                    className="inline-flex items-center gap-1"
                  >
                    <input
                      type="text"
                      value={newTagText}
                      onChange={(e) => setNewTagText(e.target.value)}
                      placeholder="Etiqueta..."
                      autoFocus
                      className="w-24 h-6 px-2 rounded border border-gold/50 bg-surface-2 text-[11px] text-text-1 focus:outline-none"
                    />
                    <button
                      type="submit"
                      className="h-6 px-1.5 rounded gold-gradient text-on-gold"
                    >
                      <Check className="w-3 h-3" />
                    </button>
                  </form>
                ) : (
                  <button
                    type="button"
                    onClick={() => setAddingTag(true)}
                    className="rounded-md border border-dashed border-white/[0.15] px-2 py-0.5 text-[11px] text-text-3 hover:text-text-1 inline-flex items-center gap-1"
                  >
                    <Plus className="w-3 h-3" />
                    Etiqueta
                  </button>
                )}
              </div>
            </div>

            <div className="p-4 flex flex-col gap-2.5">
              <span className="text-[11px] font-medium text-text-2 uppercase tracking-wider">
                Resumen comercial
              </span>
              <div className="grid grid-cols-2 gap-2">
                <div className="rounded-lg border border-gold/20 bg-surface-2 p-2.5">
                  <p className="text-[11px] text-text-2">Total cargado</p>
                  <p className="font-headline text-[15px] font-semibold text-gold tabular-nums mt-0.5">
                    {formatMoney(selectedChat.totalLoaded, currency, usdRate)}
                  </p>
                </div>
                <div className="rounded-lg border border-white/[0.06] bg-surface-2 p-2.5">
                  <p className="text-[11px] text-text-2">Cargas</p>
                  <p className="font-headline text-[15px] font-semibold text-text-1 tabular-nums mt-0.5">
                    {selectedChat.chargesCount}
                  </p>
                </div>
                <div className="rounded-lg border border-white/[0.06] bg-surface-2 p-2.5">
                  <p className="text-[11px] text-text-2">Ticket promedio</p>
                  <p className="text-[13px] font-medium text-text-1 tabular-nums mt-0.5">
                    {formatMoney(selectedChat.averageCharge, currency, usdRate)}
                  </p>
                </div>
                <div className="rounded-lg border border-white/[0.06] bg-surface-2 p-2.5">
                  <p className="text-[11px] text-text-2">Última carga</p>
                  <p className="text-[13px] font-medium text-text-1 tabular-nums mt-0.5">
                    {selectedChat.lastChargeDate}
                  </p>
                </div>
              </div>
            </div>

            <div className="p-4 flex flex-col gap-2.5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-medium text-text-2 uppercase tracking-wider">
                  Notas internas
                </span>
                <button
                  type="button"
                  onClick={() => setAddingNote((v) => !v)}
                  className="text-[12px] font-medium text-gold hover:underline"
                >
                  {addingNote ? 'Cancelar' : '+ Agregar'}
                </button>
              </div>

              {addingNote && (
                <form
                  onSubmit={handleSubmitNote}
                  className="rounded-lg border border-gold/40 bg-surface-2 p-2.5 flex flex-col gap-2"
                >
                  <textarea
                    rows={2}
                    value={newNoteText}
                    onChange={(e) => setNewNoteText(e.target.value)}
                    placeholder="Nota interna para cajeros..."
                    autoFocus
                    className="w-full resize-none bg-transparent text-[12px] text-text-1 placeholder:text-text-3 focus:outline-none"
                  />
                  <div className="flex justify-end">
                    <button
                      type="submit"
                      className="px-2.5 py-1 rounded gold-gradient text-on-gold text-[11px] font-semibold"
                    >
                      Guardar
                    </button>
                  </div>
                </form>
              )}

              {selectedChat.notes.length === 0 ? (
                <p className="text-[12px] text-text-3">
                  Sin notas internas registradas.
                </p>
              ) : (
                <div className="flex flex-col gap-2">
                  {selectedChat.notes.map((note) => (
                    <div
                      key={note.id}
                      className="rounded-lg border border-white/[0.06] bg-surface-2 p-2.5 flex flex-col gap-1"
                    >
                      <p className="text-[12px] leading-[17px] text-text-1">
                        {note.text}
                      </p>
                      <span className="text-[11px] text-text-3">
                        {note.author} · {note.relativeTime}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}
      </aside>

      {/* Drawer Rápido Cargar Saldo + Meta CAPI */}
      {chargeDrawerOpen && selectedChat && (
        <div
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex justify-end"
          onClick={() => setChargeDrawerOpen(false)}
        >
          <div
            className="w-full max-w-md h-full border-l border-white/[0.1] bg-surface-2 p-6 flex flex-col justify-between shadow-2xl overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-white/[0.06]">
                <div>
                  <h3 className="font-headline text-[18px] font-semibold text-text-1">
                    Cargar saldo VIP
                  </h3>
                  <p className="text-[12px] text-text-2 mt-0.5">
                    Jugador: {selectedChat.clientName} ({selectedChat.trackingCode})
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setChargeDrawerOpen(false)}
                  className="h-8 w-8 rounded-md hover:bg-surface-3 flex items-center justify-center text-text-2"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form
                id="quick-charge-form"
                onSubmit={handleSubmitCharge}
                className="mt-5 flex flex-col gap-4"
              >
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[12px] font-medium text-text-2 mb-1.5">
                      Monto cargado (ARS)
                    </label>
                    <input
                      type="number"
                      min={100}
                      step={100}
                      required
                      value={chargeAmount}
                      onChange={(e) => setChargeAmount(e.target.value)}
                      className="w-full h-9 px-3 rounded-md border border-white/[0.1] bg-surface-3 text-[14px] font-semibold text-gold tabular-nums focus:outline-none focus:border-gold"
                    />
                  </div>
                  <div>
                    <label className="block text-[12px] font-medium text-text-2 mb-1.5">
                      Bono opcional (%)
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={100}
                      value={chargeBonusPct}
                      onChange={(e) => setChargeBonusPct(e.target.value)}
                      className="w-full h-9 px-3 rounded-md border border-white/[0.1] bg-surface-3 text-[14px] text-text-1 tabular-nums focus:outline-none focus:border-gold"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[12px] font-medium text-text-2 mb-1.5">
                      Banco / Billetera
                    </label>
                    <select
                      value={chargeBank}
                      onChange={(e) => setChargeBank(e.target.value)}
                      className="w-full h-9 px-2.5 rounded-md border border-white/[0.1] bg-surface-3 text-[13px] text-text-1 focus:outline-none focus:border-gold"
                    >
                      <option value="Banco del Sur">Banco del Sur</option>
                      <option value="Billetera Río">Billetera Río</option>
                      <option value="Banco Pampa">Banco Pampa</option>
                      <option value="Banco Federal">Banco Federal</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[12px] font-medium text-text-2 mb-1.5">
                      ID Operación
                    </label>
                    <input
                      type="text"
                      value={chargeOpId}
                      onChange={(e) => setChargeOpId(e.target.value)}
                      className="w-full h-9 px-3 rounded-md border border-white/[0.1] bg-surface-3 font-mono text-[12px] text-text-1 focus:outline-none focus:border-gold"
                    />
                  </div>
                </div>

                {/* Meta CAPI Auto-dispatch */}
                <label className="rounded-lg border border-amethyst/30 bg-amethyst/10 p-3 flex items-start gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={sendMetaPurchase}
                    onChange={(e) => setSendMetaPurchase(e.target.checked)}
                    className="mt-0.5 rounded border-amethyst bg-surface-1 text-amethyst focus:ring-amethyst"
                  />
                  <div>
                    <span className="text-[13px] font-medium text-text-1 flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-amethyst" />
                      Enviar evento Purchase a Meta Ads automáticamente
                    </span>
                    <p className="text-[11px] text-text-2 mt-1 font-mono">
                      fbclid: {selectedChat.fbclid.slice(0, 22)}...
                    </p>
                  </div>
                </label>

                <div className="rounded-lg border border-white/[0.06] bg-surface-1 p-3 flex items-center justify-between">
                  <span className="text-[12px] text-text-2">
                    Total fichas a acreditar
                  </span>
                  <span className="font-headline text-[16px] font-semibold text-emerald tabular-nums">
                    {formatMoney(
                      Math.round(
                        (parseInt(chargeAmount || '0', 10) || 0) *
                          (1 + (parseInt(chargeBonusPct || '0', 10) || 0) / 100)
                      ),
                      currency,
                      usdRate
                    )}
                  </span>
                </div>
              </form>
            </div>

            <div className="flex items-center justify-end gap-2 pt-4 border-t border-white/[0.06]">
              <button
                type="button"
                onClick={() => setChargeDrawerOpen(false)}
                className="h-9 px-4 rounded-md border border-white/[0.1] bg-surface-3 text-[13px] font-medium text-text-1"
              >
                Cancelar
              </button>
              <button
                type="submit"
                form="quick-charge-form"
                className="h-9 px-4 rounded-md gold-gradient text-on-gold text-[13px] font-semibold"
              >
                Acreditar saldo
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

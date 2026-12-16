'use client';

import React, { useState, useMemo, useRef, useEffect } from 'react';
import {
  Search,
  ChevronDown,
  Star,
  CreditCard,
  Paperclip,
  FileText,
  Send,
  Plus,
  X,
  Check,
} from 'lucide-react';
import {
  ChatItem,
  NetworkFilter,
  RoleView,
  WhatsAppTemplate,
} from '@/lib/types';
import { formatARS } from '@/lib/seed-data';

type InboxFilterTab = 'Todos' | 'Sin responder' | 'No leídos' | 'Cargas' | 'VIP';

interface InboxViewProps {
  chats: ChatItem[];
  selectedChatId: string;
  onSelectChat: (chatId: string) => void;
  networkFilter: NetworkFilter;
  roleView: RoleView;
  templates: WhatsAppTemplate[];
  onSendMessage: (chatId: string, text: string) => void;
  onSimulateAttachment: (chatId: string) => void;
  onRegisterCharge: (
    chatId: string,
    amount: number,
    bank: string,
    operationId: string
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

  const [chargeModalOpen, setChargeModalOpen] = useState(false);
  const [chargeAmount, setChargeAmount] = useState('45000');
  const [chargeBank, setChargeBank] = useState('Banco del Sur');
  const [chargeOpId, setChargeOpId] = useState('OP-780912');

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
    if (roleView === 'Agente / Cajero') {
      const allowed = ['Atmósfera 01', 'Atmósfera 02', 'Huellitas Arg'];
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
        !chat.handle.toLowerCase().includes(q)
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

  const handleSelectTemplate = (tpl: WhatsAppTemplate) => {
    setComposerText(tpl.content);
    setShowTemplates(false);
  };

  const handleSubmitCharge = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedChat) return;
    const numeric = parseInt(chargeAmount.replace(/\D/g, ''), 10);
    if (!numeric || numeric <= 0) return;
    onRegisterCharge(
      selectedChat.id,
      numeric,
      chargeBank,
      chargeOpId.trim() || `OP-${Math.floor(781000 + Math.random() * 8999)}`
    );
    setChargeModalOpen(false);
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

  const statusBadgeColor = (status: ChatItem['status']) => {
    if (status === 'En atención') return 'text-info';
    if (status === 'Nuevo') return 'text-accent-soft';
    if (status === 'Pendiente') return 'text-warning';
    return 'text-success';
  };

  return (
    <div className="flex-1 min-w-0 grid grid-cols-1 lg:grid-cols-12 min-h-screen">
      {/* Columna 1: Lista de chats */}
      <section className="lg:col-span-4 border-r border-border-subtle bg-surface-1 flex flex-col max-h-screen">
        <div className="p-3 border-b border-border-subtle flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <h1 className="font-headline text-[16px] font-semibold text-text-1">
              Bandeja de entrada
            </h1>
            <span className="font-label text-[12px] font-medium text-text-2 tabular-nums">
              {filteredChats.length} chats
            </span>
          </div>

          <div className="h-8 px-2.5 rounded-[6px] border border-border-strong bg-surface-2 flex items-center gap-2 min-w-0 focus-within:border-accent transition-colors">
            <Search className="w-4 h-4 text-text-2 shrink-0" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar por nombre, teléfono o usuario..."
              className="flex-1 bg-transparent font-body text-[13px] text-text-1 placeholder:text-text-2 focus:outline-none min-w-0"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="text-text-3 hover:text-text-1"
                aria-label="Limpiar búsqueda"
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
                  className={`rounded-[6px] px-2 py-1 font-label text-[12px] font-medium tabular-nums transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-accent text-on-accent'
                      : 'border border-border-subtle bg-surface-2 text-text-2 hover:text-text-1 hover:border-border-strong'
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
                className="w-full h-7 pl-2.5 pr-7 rounded-[6px] border border-border-strong bg-surface-2 font-label text-[12px] font-medium text-text-1 appearance-none focus:outline-none focus:border-accent"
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
              className={`h-7 px-2.5 rounded-[6px] border font-label text-[12px] font-medium transition-colors whitespace-nowrap shrink-0 ${
                onlyMine
                  ? 'border-accent bg-accent/15 text-accent-soft'
                  : 'border-border-strong bg-surface-2 text-text-2 hover:text-text-1'
              }`}
            >
              Solo míos
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto divide-y divide-border-subtle">
          {filteredChats.length === 0 ? (
            <div className="p-8 text-center flex flex-col items-center gap-2">
              <p className="text-[13px] font-medium text-text-1">
                No hay conversaciones con estos filtros
              </p>
              <button
                type="button"
                onClick={() => {
                  setActiveTab('Todos');
                  setLineFilter('Todas las líneas');
                  setOnlyMine(false);
                  setSearchQuery('');
                }}
                className="mt-1 px-3 py-1.5 rounded-[6px] border border-border-strong bg-surface-2 text-[12px] font-medium text-text-1 hover:bg-surface-3"
              >
                Restablecer filtros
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
                  className={`w-full p-3 flex items-start gap-2.5 text-left transition-colors ${
                    isSelected
                      ? 'bg-surface-2 border-l-2 border-accent'
                      : 'hover:bg-surface-2/60 border-l-2 border-transparent'
                  }`}
                >
                  <span
                    className={`h-9 w-9 shrink-0 rounded-full bg-surface-3 border flex items-center justify-center font-headline text-[12px] font-semibold ${
                      isSelected
                        ? 'border-accent text-accent-soft'
                        : 'border-border-strong text-text-1'
                    }`}
                  >
                    {chat.initials}
                  </span>
                  <div className="min-w-0 flex-1 flex flex-col gap-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-label text-[13px] font-medium text-text-1 truncate flex items-center gap-1">
                        <span className="truncate">{chat.clientName}</span>
                        {chat.isVip && (
                          <Star className="w-3.5 h-3.5 text-warning fill-warning shrink-0" />
                        )}
                      </span>
                      <span className="font-label text-[12px] font-medium text-text-2 tabular-nums shrink-0">
                        {chat.lastTime}
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-2">
                      <p className="font-body text-[13px] text-text-2 truncate">
                        {chat.lastMessage}
                      </p>
                      {chat.unreadCount > 0 && (
                        <span className="rounded-full bg-accent px-2 py-0.5 font-label text-[11px] font-medium text-on-accent tabular-nums shrink-0">
                          {chat.unreadCount}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5 min-w-0">
                      <span
                        className={`rounded-[6px] bg-surface-3 px-1.5 py-0.5 font-label text-[11px] font-medium whitespace-nowrap shrink-0 ${statusBadgeColor(
                          chat.status
                        )}`}
                      >
                        {chat.status}
                      </span>
                      <span className="font-label text-[12px] text-text-2 truncate min-w-0">
                        {chat.network} · {chat.lineName}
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
      <section className="lg:col-span-5 border-r border-border-subtle bg-canvas flex flex-col justify-between max-h-screen">
        {selectedChat ? (
          <>
            <header className="px-4 py-3 border-b border-border-subtle bg-surface-1 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="h-9 w-9 shrink-0 rounded-full bg-surface-3 border border-accent flex items-center justify-center font-headline text-[12px] font-semibold text-accent-soft">
                  {selectedChat.initials}
                </span>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <h2 className="font-headline text-[16px] font-semibold text-text-1 truncate">
                      {selectedChat.clientName}
                    </h2>
                    {selectedChat.isVip && (
                      <span className="rounded-[6px] bg-surface-3 px-1.5 py-0.5 font-label text-[11px] font-medium text-accent-soft shrink-0">
                        VIP
                      </span>
                    )}
                  </div>
                  <p className="font-label text-[12px] font-medium text-text-2 tabular-nums truncate">
                    {selectedChat.phone} · {selectedChat.lineName}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setChargeAmount('45000');
                    setChargeOpId(
                      `OP-${Math.floor(781000 + Math.random() * 8999)}`
                    );
                    setChargeModalOpen(true);
                  }}
                  className="inline-flex h-8 items-center justify-center gap-1.5 rounded-[6px] bg-accent hover:bg-accent/90 px-3 text-on-accent font-label text-[13px] font-medium transition-colors whitespace-nowrap shrink-0"
                >
                  <CreditCard className="w-4 h-4" />
                  <span>Cargar saldo</span>
                </button>
              </div>
            </header>

            <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-3">
              <div className="flex justify-center">
                <span className="rounded-full border border-border-subtle bg-surface-2 px-3 py-1 font-label text-[12px] font-medium text-text-2">
                  Hoy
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
                        msg.receiptEmbed ? 'max-w-[85%]' : 'max-w-[78%]'
                      } rounded-[10px] p-3 flex flex-col gap-2 ${
                        isAgent
                          ? 'border border-border-strong bg-surface-3'
                          : msg.receiptEmbed
                            ? 'border border-border-strong bg-surface-2'
                            : 'border border-border-subtle bg-surface-2'
                      }`}
                    >
                      <p className="font-body text-[13px] leading-[18px] text-text-1 whitespace-pre-wrap">
                        {msg.text}
                      </p>

                      {msg.receiptEmbed && (
                        <div className="rounded-[6px] border border-border-strong bg-surface-1 p-2 flex items-center justify-between gap-3">
                          <div className="flex items-center gap-2 min-w-0">
                            <div className="h-10 w-10 shrink-0 rounded-[6px] border border-border-strong bg-surface-2 flex flex-col items-center justify-center">
                              <span className="font-label text-[12px] font-medium text-accent-soft tabular-nums">
                                {msg.receiptEmbed.amountLabel}
                              </span>
                            </div>
                            <div className="min-w-0">
                              <p className="font-label text-[13px] font-medium text-text-1 tabular-nums truncate">
                                {msg.receiptEmbed.statusLabel}
                              </p>
                              <p className="font-label text-[12px] text-text-2 truncate">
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
                            className="rounded-[6px] border border-border-strong bg-surface-2 hover:bg-surface-3 px-2.5 py-1 font-label text-[12px] font-medium text-text-1 whitespace-nowrap shrink-0 transition-colors"
                          >
                            Ver detalle
                          </button>
                        </div>
                      )}

                      <span
                        className={`font-label text-[11px] font-medium self-end tabular-nums ${
                          isAgent ? 'text-info' : 'text-text-2'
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

            <footer className="relative p-3 border-t border-border-subtle bg-surface-1 flex flex-col gap-2">
              {showTemplates && (
                <div className="absolute bottom-full left-3 right-3 mb-2 rounded-[10px] border border-border-strong bg-surface-2 p-2 shadow-2xl z-20">
                  <div className="flex items-center justify-between px-2 pb-1.5 border-b border-border-subtle">
                    <span className="text-[11px] font-medium uppercase tracking-wider text-text-2">
                      Plantillas rápidas (Ventana 24h)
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
                        onClick={() => handleSelectTemplate(tpl)}
                        className="w-full px-2.5 py-2 rounded-[6px] hover:bg-surface-3 text-left flex items-start justify-between gap-3 transition-colors"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-[11px] text-accent-soft">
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

              <div className="rounded-[6px] border border-border-strong bg-surface-2 p-2 focus-within:border-accent transition-colors">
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
                  placeholder="Escribí un mensaje o / para insertar una plantilla (Enter envía)..."
                  className="w-full resize-none bg-transparent font-body text-[13px] text-text-1 placeholder:text-text-2 focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => onSimulateAttachment(selectedChat.id)}
                    className="inline-flex items-center gap-1.5 font-label text-[12px] font-medium text-text-2 hover:text-text-1 transition-colors"
                  >
                    <Paperclip className="w-3.5 h-3.5" />
                    <span>Adjuntar (demo)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowTemplates((v) => !v)}
                    className="inline-flex items-center gap-1.5 font-label text-[12px] font-medium text-text-2 hover:text-text-1 transition-colors"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>Plantilla (/)</span>
                  </button>
                </div>
                <button
                  type="button"
                  onClick={handleSend}
                  disabled={!composerText.trim()}
                  className="h-8 px-3 rounded-[6px] bg-accent hover:bg-accent/90 disabled:opacity-40 text-on-accent font-label text-[13px] font-medium inline-flex items-center gap-1.5 transition-colors"
                >
                  <span>Enviar</span>
                  <Send className="w-3.5 h-3.5" />
                </button>
              </div>
            </footer>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-text-2 text-[13px]">
            Seleccioná un chat para ver la conversación.
          </div>
        )}
      </section>

      {/* Columna 3: Ficha del cliente */}
      <aside className="lg:col-span-3 bg-surface-1 flex flex-col divide-y divide-border-subtle max-h-screen overflow-y-auto">
        {selectedChat && (
          <>
            <div className="p-4 flex flex-col gap-2.5">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <h3 className="font-headline text-[16px] font-semibold text-text-1">
                    {selectedChat.clientName}
                  </h3>
                  <p className="font-label text-[12px] text-text-2 text-balance mt-0.5">
                    {selectedChat.handle} · {selectedChat.phone}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onToggleVip(selectedChat.id)}
                  title="Alternar estado VIP"
                  className={`rounded-[6px] px-2 py-1 font-label text-[12px] font-medium shrink-0 transition-colors ${
                    selectedChat.isVip
                      ? 'bg-accent text-on-accent'
                      : 'border border-border-strong bg-surface-2 text-text-2 hover:text-text-1'
                  }`}
                >
                  {selectedChat.isVip ? 'VIP' : 'Hacer VIP'}
                </button>
              </div>

              <div className="flex flex-wrap gap-1.5 items-center">
                {selectedChat.tags.map((tag) => (
                  <span
                    key={tag}
                    className={`rounded-[6px] bg-surface-3 px-2 py-0.5 font-label text-[12px] font-medium inline-flex items-center gap-1 ${
                      tag === 'VIP' ? 'text-accent-soft' : 'text-text-2'
                    }`}
                  >
                    {tag}
                    <button
                      type="button"
                      onClick={() => onRemoveTag(selectedChat.id, tag)}
                      className="text-text-3 hover:text-text-1"
                      aria-label={`Quitar etiqueta ${tag}`}
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}

                {addingTag ? (
                  <form onSubmit={handleSubmitTag} className="inline-flex items-center gap-1">
                    <input
                      type="text"
                      value={newTagText}
                      onChange={(e) => setNewTagText(e.target.value)}
                      placeholder="Etiqueta..."
                      autoFocus
                      className="w-24 h-6 px-2 rounded-[6px] border border-accent bg-surface-2 text-[12px] text-text-1 focus:outline-none"
                    />
                    <button
                      type="submit"
                      className="h-6 px-1.5 rounded-[6px] bg-accent text-on-accent text-[11px]"
                    >
                      <Check className="w-3 h-3" />
                    </button>
                  </form>
                ) : (
                  <button
                    type="button"
                    onClick={() => setAddingTag(true)}
                    className="rounded-[6px] border border-dashed border-border-strong px-2 py-0.5 font-label text-[11px] text-text-3 hover:text-text-1 hover:border-text-2 inline-flex items-center gap-1"
                  >
                    <Plus className="w-3 h-3" />
                    Etiqueta
                  </button>
                )}
              </div>
            </div>

            <div className="p-4 flex flex-col gap-2.5">
              <span className="font-label text-[12px] font-medium text-text-2 uppercase tracking-wide">
                Resumen comercial
              </span>
              <div className="grid grid-cols-2 gap-2">
                <div className="rounded-[6px] border border-border-subtle bg-surface-2 p-2.5">
                  <p className="font-label text-[12px] text-text-2">
                    Total cargado
                  </p>
                  <p className="font-headline text-[16px] font-semibold text-text-1 tabular-nums mt-0.5">
                    {formatARS(selectedChat.totalLoaded)}
                  </p>
                </div>
                <div className="rounded-[6px] border border-border-subtle bg-surface-2 p-2.5">
                  <p className="font-label text-[12px] text-text-2">Cargas</p>
                  <p className="font-headline text-[16px] font-semibold text-text-1 tabular-nums mt-0.5">
                    {selectedChat.chargesCount}
                  </p>
                </div>
                <div className="rounded-[6px] border border-border-subtle bg-surface-2 p-2.5">
                  <p className="font-label text-[12px] text-text-2">
                    Promedio
                  </p>
                  <p className="font-label text-[13px] font-medium text-text-1 tabular-nums mt-0.5">
                    {formatARS(selectedChat.averageCharge)}
                  </p>
                </div>
                <div className="rounded-[6px] border border-border-subtle bg-surface-2 p-2.5">
                  <p className="font-label text-[12px] text-text-2">
                    Última carga
                  </p>
                  <p className="font-label text-[13px] font-medium text-text-1 tabular-nums mt-0.5">
                    {selectedChat.lastChargeDate}
                  </p>
                </div>
              </div>
            </div>

            <div className="p-4 flex flex-col gap-2.5">
              <div className="flex items-center justify-between">
                <span className="font-label text-[12px] font-medium text-text-2 uppercase tracking-wide">
                  Notas internas
                </span>
                <button
                  type="button"
                  onClick={() => setAddingNote((v) => !v)}
                  className="font-label text-[12px] font-medium text-accent-soft hover:underline"
                >
                  {addingNote ? 'Cancelar' : '+ Agregar'}
                </button>
              </div>

              {addingNote && (
                <form
                  onSubmit={handleSubmitNote}
                  className="rounded-[6px] border border-accent bg-surface-2 p-2.5 flex flex-col gap-2"
                >
                  <textarea
                    rows={2}
                    value={newNoteText}
                    onChange={(e) => setNewNoteText(e.target.value)}
                    placeholder="Escribí una nota interna sobre el cliente..."
                    autoFocus
                    className="w-full resize-none bg-transparent text-[13px] text-text-1 placeholder:text-text-3 focus:outline-none"
                  />
                  <div className="flex justify-end">
                    <button
                      type="submit"
                      className="px-2.5 py-1 rounded-[6px] bg-accent text-on-accent text-[12px] font-medium"
                    >
                      Guardar nota
                    </button>
                  </div>
                </form>
              )}

              {selectedChat.notes.length === 0 ? (
                <div className="rounded-[6px] border border-border-subtle bg-surface-2/50 p-3 text-[12px] text-text-3">
                  Sin notas internas registradas.
                </div>
              ) : (
                <div className="flex flex-col gap-2">
                  {selectedChat.notes.map((note) => (
                    <div
                      key={note.id}
                      className="rounded-[6px] border border-border-subtle bg-surface-2 p-2.5 flex flex-col gap-1"
                    >
                      <p className="font-body text-[13px] leading-[18px] text-text-1">
                        {note.text}
                      </p>
                      <span className="font-label text-[12px] text-text-2">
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

      {/* Modal Cargar Saldo */}
      {chargeModalOpen && selectedChat && (
        <div
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-[2px] flex items-center justify-center p-4"
          onClick={() => setChargeModalOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-[14px] border border-border-strong bg-surface-1 p-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-border-subtle">
              <div>
                <h3 className="font-headline text-[16px] font-semibold text-text-1">
                  Registrar carga manual
                </h3>
                <p className="text-[12px] text-text-2">
                  Cliente: {selectedChat.clientName} ({selectedChat.network})
                </p>
              </div>
              <button
                type="button"
                onClick={() => setChargeModalOpen(false)}
                className="text-text-2 hover:text-text-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmitCharge} className="mt-4 flex flex-col gap-3">
              <div>
                <label className="block text-[12px] font-medium text-text-2 mb-1">
                  Monto acreditado (ARS)
                </label>
                <input
                  type="number"
                  min={100}
                  step={100}
                  value={chargeAmount}
                  onChange={(e) => setChargeAmount(e.target.value)}
                  required
                  className="w-full h-9 px-3 rounded-[6px] border border-border-strong bg-surface-2 text-[14px] text-text-1 tabular-nums focus:outline-none focus:border-accent"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[12px] font-medium text-text-2 mb-1">
                    Banco / Billetera
                  </label>
                  <select
                    value={chargeBank}
                    onChange={(e) => setChargeBank(e.target.value)}
                    className="w-full h-9 px-2.5 rounded-[6px] border border-border-strong bg-surface-2 text-[13px] text-text-1 focus:outline-none focus:border-accent"
                  >
                    <option value="Banco del Sur">Banco del Sur</option>
                    <option value="Billetera Río">Billetera Río</option>
                    <option value="Banco Pampa">Banco Pampa</option>
                    <option value="Banco Federal">Banco Federal</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[12px] font-medium text-text-2 mb-1">
                    Nº Operación
                  </label>
                  <input
                    type="text"
                    value={chargeOpId}
                    onChange={(e) => setChargeOpId(e.target.value)}
                    className="w-full h-9 px-3 rounded-[6px] border border-border-strong bg-surface-2 font-mono text-[12px] text-text-1 focus:outline-none focus:border-accent"
                  />
                </div>
              </div>

              <p className="text-[12px] text-text-2 rounded-[6px] border border-border-subtle bg-surface-2 p-2.5">
                Al confirmar, la carga quedará registrada en el historial del
                cliente y se notificará en el chat activo.
              </p>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setChargeModalOpen(false)}
                  className="h-8 px-3 rounded-[6px] border border-border-strong bg-surface-2 text-[13px] font-medium text-text-1 hover:bg-surface-3"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="h-8 px-4 rounded-[6px] bg-accent hover:bg-accent/90 text-[13px] font-medium text-on-accent"
                >
                  Confirmar carga
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

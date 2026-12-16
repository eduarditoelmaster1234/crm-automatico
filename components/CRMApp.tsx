'use client';

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { CheckCircle2, Info } from 'lucide-react';
import {
  AIModelId,
  AgentAvailability,
  AgentItem,
  CRMState,
  NavSection,
  NetworkFilter,
  RoleView,
  WhatsAppTemplate,
} from '@/lib/types';
import { INITIAL_CRM_STATE, formatARS } from '@/lib/seed-data';
import Sidebar from './Sidebar';
import CommandPalette from './CommandPalette';
import InboxView from './views/InboxView';
import ReceiptsView from './views/ReceiptsView';
import PerformanceView from './views/PerformanceView';
import LinesView from './views/LinesView';
import AgentsView from './views/AgentsView';
import SettingsView from './views/SettingsView';

const STORAGE_KEY = 'vertice_crm_state_v1';

interface ToastMessage {
  id: string;
  text: string;
  tone?: 'success' | 'info';
}

export default function CRMApp() {
  const [state, setState] = useState<CRMState>(INITIAL_CRM_STATE);
  const [hydrated, setHydrated] = useState(false);

  const [activeSection, setActiveSection] = useState<NavSection>('inbox');
  const [networkFilter, setNetworkFilter] = useState<NetworkFilter>('all');
  const [roleView, setRoleView] = useState<RoleView>('Dueño');
  const [availability, setAvailability] =
    useState<AgentAvailability>('Disponible');
  const [commandOpen, setCommandOpen] = useState(false);

  const [selectedChatId, setSelectedChatId] = useState<string>('chat-mateo');
  const [selectedReceiptId, setSelectedReceiptId] = useState<string | null>(
    null
  );
  const [settingsTab, setSettingsTab] = useState<
    'networks' | 'ai' | 'qr' | 'templates'
  >('ai');
  const [liveApprovedDelta, setLiveApprovedDelta] = useState<number>(0);

  const [toast, setToast] = useState<ToastMessage | null>(null);

  const showToast = useCallback(
    (text: string, tone: 'success' | 'info' = 'success') => {
      const id = String(Date.now());
      setToast({ id, text, tone });
      setTimeout(() => {
        setToast((curr) => (curr?.id === id ? null : curr));
      }, 3200);
    },
    []
  );

  // Hydrate from localStorage safely after mount
  useEffect(() => {
    const timer = setTimeout(() => {
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as CRMState;
          if (
            parsed &&
            Array.isArray(parsed.chats) &&
            Array.isArray(parsed.receipts)
          ) {
            setState(parsed);
          }
        }
      } catch {
        // Ignore corrupted local state
      }
      setHydrated(true);
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state, hydrated]);

  // Global Cmd+K / Ctrl+K shortcut
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandOpen((o) => !o);
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const currentActorName = useMemo(() => {
    if (roleView === 'Dueño') return 'Franco Rinaldi';
    if (roleView === 'Superagente') return 'Carolina Méndez';
    return 'Tomás Villalba';
  }, [roleView]);

  const pendingReceiptsCount = useMemo(() => {
    return state.receipts.filter(
      (r) =>
        r.status === 'pending' &&
        (networkFilter === 'all' || r.network === networkFilter)
    ).length;
  }, [state.receipts, networkFilter]);

  const problemLinesCount = useMemo(() => {
    return state.lines.filter(
      (l) =>
        !l.archived &&
        l.status === 'Con problemas' &&
        (networkFilter === 'all' || l.network === networkFilter)
    ).length;
  }, [state.lines, networkFilter]);

  const nowHHMM = () => {
    const d = new Date();
    return `${String(d.getHours()).padStart(2, '0')}:${String(
      d.getMinutes()
    ).padStart(2, '0')}`;
  };

  // Inbox handlers
  const handleSelectChat = (chatId: string) => {
    setSelectedChatId(chatId);
    setState((prev) => ({
      ...prev,
      chats: prev.chats.map((c) =>
        c.id === chatId ? { ...c, unreadCount: 0 } : c
      ),
    }));
  };

  const handleSendMessage = (chatId: string, text: string) => {
    const time = nowHHMM();
    setState((prev) => ({
      ...prev,
      chats: prev.chats.map((c) => {
        if (c.id !== chatId) return c;
        return {
          ...c,
          lastMessage: text,
          lastTime: time,
          unanswered: false,
          unreadCount: 0,
          messages: [
            ...c.messages,
            {
              id: `msg-${Date.now()}`,
              sender: 'agent',
              text,
              timestamp: time,
              readStatus: 'Entregado',
            },
          ],
        };
      }),
    }));
  };

  const handleSimulateAttachment = (chatId: string) => {
    const chat = state.chats.find((c) => c.id === chatId);
    if (!chat) return;
    const time = nowHHMM();
    const amount = 35000;
    const opNum = Math.floor(781000 + Math.random() * 8999);
    const opId = `OP-${opNum}`;
    const receiptId = `rec-${opNum}`;

    setState((prev) => ({
      ...prev,
      chats: prev.chats.map((c) => {
        if (c.id !== chatId) return c;
        return {
          ...c,
          lastMessage: `Comprobante adjunto (${opId})`,
          lastTime: time,
          hasCharge: true,
          messages: [
            ...c.messages,
            {
              id: `msg-${Date.now()}`,
              sender: 'client',
              text: 'Te adjunto este comprobante de transferencia (demo).',
              timestamp: time,
              receiptEmbed: {
                receiptId,
                amountLabel: '$35k',
                amount,
                statusLabel: '$ 35.000 · Pendiente',
                bank: 'Banco del Sur',
                operationId: opId,
              },
            },
          ],
        };
      }),
      receipts: [
        {
          id: receiptId,
          operationId: opId,
          clientName: chat.clientName,
          chatId: chat.id,
          summaryAI:
            'Transferencia validable de $ 35.000 leída desde adjunto demo.',
          agentName: currentActorName,
          network: chat.network,
          lineName: chat.lineName,
          amount,
          amountDisplay: formatARS(amount),
          bank: 'Banco del Sur',
          holderName: chat.clientName,
          extractedDate: `16/12/2026 ${time}`,
          confidence: 96,
          warnings: [],
          waitLabel: 'Ahora',
          status: 'pending',
        },
        ...prev.receipts,
      ],
    }));

    showToast(`Comprobante ${opId} enviado a auditoría IA`);
  };

  const handleRegisterCharge = (
    chatId: string,
    amount: number,
    bank: string,
    operationId: string
  ) => {
    const time = nowHHMM();
    const chat = state.chats.find((c) => c.id === chatId);
    if (!chat) return;

    setLiveApprovedDelta((d) => d + amount);
    setState((prev) => ({
      ...prev,
      chats: prev.chats.map((c) => {
        if (c.id !== chatId) return c;
        const nextTotal = c.totalLoaded + amount;
        const nextCount = c.chargesCount + 1;
        return {
          ...c,
          totalLoaded: nextTotal,
          chargesCount: nextCount,
          averageCharge: Math.round(nextTotal / nextCount),
          lastChargeDate: '16/12/2026',
          hasCharge: true,
          unanswered: false,
          status: 'Resuelto',
          lastMessage: `Carga acreditada: ${formatARS(amount)} (${operationId})`,
          lastTime: time,
          messages: [
            ...c.messages,
            {
              id: `msg-${Date.now()}`,
              sender: 'agent',
              text: `¡Listo! Registramos tu carga de ${formatARS(amount)} (${bank} · ${operationId}).`,
              timestamp: time,
              readStatus: 'Leído',
            },
          ],
        };
      }),
      activities: [
        {
          id: `act-${Date.now()}`,
          dateGroup: '16/12/2026',
          actor: currentActorName,
          description: `registró una carga manual de ${formatARS(amount)} (${operationId}) para ${chat.clientName}`,
          tone: 'normal',
          targetSection: 'inbox',
          targetId: chatId,
        },
        ...prev.activities,
      ],
    }));
    showToast(`Carga de ${formatARS(amount)} acreditada a ${chat.clientName}`);
  };

  const handleAddNote = (chatId: string, text: string) => {
    setState((prev) => ({
      ...prev,
      chats: prev.chats.map((c) =>
        c.id === chatId
          ? {
              ...c,
              notes: [
                {
                  id: `note-${Date.now()}`,
                  author: currentActorName,
                  relativeTime: 'recién',
                  text,
                },
                ...c.notes,
              ],
            }
          : c
      ),
    }));
    showToast('Nota interna guardada');
  };

  const handleToggleVip = (chatId: string) => {
    setState((prev) => ({
      ...prev,
      chats: prev.chats.map((c) => {
        if (c.id !== chatId) return c;
        const nextVip = !c.isVip;
        const tags = nextVip
          ? Array.from(new Set(['VIP', ...c.tags]))
          : c.tags.filter((t) => t !== 'VIP');
        return { ...c, isVip: nextVip, tags };
      }),
    }));
  };

  const handleAddTag = (chatId: string, tag: string) => {
    setState((prev) => ({
      ...prev,
      chats: prev.chats.map((c) =>
        c.id === chatId && !c.tags.includes(tag)
          ? {
              ...c,
              tags: [...c.tags, tag],
              isVip: tag.toUpperCase() === 'VIP' ? true : c.isVip,
            }
          : c
      ),
    }));
  };

  const handleRemoveTag = (chatId: string, tag: string) => {
    setState((prev) => ({
      ...prev,
      chats: prev.chats.map((c) =>
        c.id === chatId
          ? {
              ...c,
              tags: c.tags.filter((t) => t !== tag),
              isVip: tag.toUpperCase() === 'VIP' ? false : c.isVip,
            }
          : c
      ),
    }));
  };

  // Receipts handlers
  const handleApproveReceipts = (ids: string[], customAmount?: number) => {
    const targets = state.receipts.filter(
      (r) => ids.includes(r.id) && r.status === 'pending'
    );
    if (targets.length === 0) return;

    const addedTotal = targets.reduce(
      (acc, r) => acc + (customAmount ?? r.amount ?? 0),
      0
    );
    setLiveApprovedDelta((d) => d + addedTotal);

    const time = nowHHMM();

    setState((prev) => {
      const updatedReceipts = prev.receipts.map((r) => {
        if (!ids.includes(r.id) || r.status !== 'pending') return r;
        const finalAmt = customAmount ?? r.amount ?? 0;
        return {
          ...r,
          amount: finalAmt,
          amountDisplay: formatARS(finalAmt),
          status: 'approved' as const,
          warnings: [],
          waitLabel: 'Aprobado',
          waitUrgent: false,
          approvedBy: currentActorName,
          approvedAt: `16/12/2026 ${time}`,
        };
      });

      const updatedChats = prev.chats.map((c) => {
        const matched = targets.filter((t) => t.chatId === c.id);
        if (matched.length === 0) return c;
        const sumForChat = matched.reduce(
          (acc, t) => acc + (customAmount ?? t.amount ?? 0),
          0
        );
        const nextTotal = c.totalLoaded + sumForChat;
        const nextCount = c.chargesCount + matched.length;
        return {
          ...c,
          totalLoaded: nextTotal,
          chargesCount: nextCount,
          averageCharge: Math.round(nextTotal / nextCount),
          lastChargeDate: '16/12/2026',
          status: 'Resuelto' as const,
          unanswered: false,
          messages: c.messages.map((m) =>
            m.receiptEmbed && ids.includes(m.receiptEmbed.receiptId)
              ? {
                  ...m,
                  receiptEmbed: {
                    ...m.receiptEmbed,
                    statusLabel: `${formatARS(
                      customAmount ?? m.receiptEmbed.amount
                    )} · Aprobado`,
                  },
                }
              : m
          ),
        };
      });

      const newActivities = targets.map((t) => {
        const amt = customAmount ?? t.amount ?? 0;
        return {
          id: `act-${Date.now()}-${t.id}`,
          dateGroup: '16/12/2026',
          actor: currentActorName,
          description: `confirmó el comprobante ${t.operationId} y registró una carga de ${formatARS(amt)} para ${t.clientName}`,
          tone: 'normal' as const,
          targetSection: 'receipts' as const,
          targetId: t.id,
        };
      });

      return {
        ...prev,
        receipts: updatedReceipts,
        chats: updatedChats,
        activities: [...newActivities, ...prev.activities],
      };
    });

    showToast(
      targets.length === 1
        ? `Comprobante ${targets[0].operationId} aprobado`
        : `${targets.length} comprobantes aprobados en lote`
    );
  };

  const handleRejectReceipt = (id: string, reason: string) => {
    const target = state.receipts.find((r) => r.id === id);
    if (!target) return;
    setState((prev) => ({
      ...prev,
      receipts: prev.receipts.map((r) =>
        r.id === id
          ? {
              ...r,
              status: 'invalid',
              rejectionReason: reason,
              warnings: [{ label: reason, tone: 'danger' }],
              waitUrgent: false,
            }
          : r
      ),
      activities: [
        {
          id: `act-${Date.now()}`,
          dateGroup: '16/12/2026',
          actor: currentActorName,
          description: `rechazó el comprobante ${target.operationId} de ${target.clientName} (${reason})`,
          tone: 'normal',
          targetSection: 'receipts',
          targetId: target.id,
        },
        ...prev.activities,
      ],
    }));
    showToast(`Comprobante ${target.operationId} marcado como inválido`, 'info');
  };

  const handleReanalyzeReceipt = (id: string) => {
    const model = state.selectedAIModel;
    const modelName =
      model === 'haiku-5.5'
        ? 'Haiku 5.5'
        : model === 'sonnet-5.5'
          ? 'Sonnet 5.5'
          : 'Opus 5.5';

    setState((prev) => ({
      ...prev,
      receipts: prev.receipts.map((r) => {
        if (r.id !== id) return r;
        if (r.amount === null && model !== 'haiku-5.5') {
          return {
            ...r,
            amount: 32000,
            amountDisplay: '$ 32.000',
            confidence: model === 'opus-5.5' ? 98 : 94,
            summaryAI: `Lectura mejorada con ${modelName}: transferencia legible de $ 32.000 hacia cuenta operativa.`,
            warnings: [],
          };
        }
        return {
          ...r,
          confidence: Math.min(99, r.confidence + (model === 'opus-5.5' ? 6 : 3)),
          summaryAI: `${r.summaryAI} (Verificado con ${modelName})`,
        };
      }),
    }));
    showToast(`Lectura actualizada usando ${modelName}`);
  };

  // Lines handlers
  const handleReconnectLine = (id: string) => {
    const line = state.lines.find((l) => l.id === id);
    if (!line) return;
    setState((prev) => ({
      ...prev,
      lines: prev.lines.map((l) =>
        l.id === id
          ? {
              ...l,
              status: 'Funcionando',
              quality: l.quality === 'Baja' ? 'Media' : 'Alta',
              dailyLimit: l.dailyLimit ?? 250,
              issueMessage: undefined,
              issueType: undefined,
              lastSyncDate: '16/12',
            }
          : l
      ),
      activities: [
        {
          id: `act-${Date.now()}`,
          dateGroup: '16/12/2026',
          actor: currentActorName,
          description: `reconectó la línea ${line.name} (${line.phone})`,
          tone: 'normal',
          targetSection: 'lines',
          targetId: line.id,
        },
        ...prev.activities,
      ],
    }));
    showToast(`Línea ${line.name} reconectada y funcionando`);
  };

  const handleReregisterLine = (id: string) => {
    const line = state.lines.find((l) => l.id === id);
    if (!line) return;
    setState((prev) => ({
      ...prev,
      lines: prev.lines.map((l) =>
        l.id === id
          ? {
              ...l,
              status: 'Funcionando',
              quality: 'Media',
              issueMessage: undefined,
              issueType: undefined,
              lastSyncDate: '16/12',
            }
          : l
      ),
      activities: [
        {
          id: `act-${Date.now()}`,
          dateGroup: '16/12/2026',
          actor: currentActorName,
          description: `re-registró el número ${line.name} en Meta Cloud API`,
          tone: 'normal',
          targetSection: 'lines',
          targetId: line.id,
        },
        ...prev.activities,
      ],
    }));
    showToast(`Número ${line.name} re-registrado en Meta`);
  };

  const handleToggleArchiveLine = (id: string) => {
    const line = state.lines.find((l) => l.id === id);
    if (!line) return;
    setState((prev) => ({
      ...prev,
      lines: prev.lines.map((l) =>
        l.id === id ? { ...l, archived: !l.archived } : l
      ),
    }));
    showToast(
      line.archived
        ? `Línea ${line.name} restaurada a activas`
        : `Línea ${line.name} archivada`,
      'info'
    );
  };

  const handleAddLine = (
    name: string,
    phone: string,
    network: 'Red principal' | 'Z1',
    provider: 'Zernio' | 'Meta' | 'Evolution'
  ) => {
    const newId = `line-${Date.now()}`;
    setState((prev) => ({
      ...prev,
      lines: [
        {
          id: newId,
          name,
          phone,
          network,
          provider,
          status: 'Funcionando',
          quality: 'Alta',
          dailySent: 0,
          dailyLimit: 250,
          waNameStatus: 'Aprobado',
          chatsCount: 0,
          lastSyncDate: '16/12',
          archived: false,
        },
        ...prev.lines,
      ],
      activities: [
        {
          id: `act-${Date.now()}`,
          dateGroup: '16/12/2026',
          actor: currentActorName,
          description: `vinculó la nueva línea ${name} (${provider})`,
          tone: 'normal',
          targetSection: 'lines',
          targetId: newId,
        },
        ...prev.activities,
      ],
    }));
    showToast(`Línea ${name} conectada exitosamente`);
  };

  const handleVerifyWebhook = () => {
    const time = nowHHMM();
    setState((prev) => ({
      ...prev,
      webhookVerifiedAt: `Hoy ${time} · 200 OK`,
    }));
    showToast('Webhook de Zernio verificado (200 OK)');
  };

  // Agents handlers
  const handleAddAgent = (agent: Omit<AgentItem, 'id'>) => {
    const id = `ag-${Date.now()}`;
    setState((prev) => ({
      ...prev,
      agents: [...prev.agents, { ...agent, id }],
      activities: [
        {
          id: `act-${Date.now()}`,
          dateGroup: '16/12/2026',
          actor: currentActorName,
          description: `dio de alta al agente ${agent.name} (${agent.role}) en ${agent.network}`,
          tone: 'normal',
          targetSection: 'agents',
          targetId: id,
        },
        ...prev.activities,
      ],
    }));
    showToast(`Agente ${agent.name} creado`);
  };

  const handleUpdateAgentLines = (
    agentId: string,
    visibleLines: 'Todas' | string[]
  ) => {
    setState((prev) => ({
      ...prev,
      agents: prev.agents.map((a) =>
        a.id === agentId ? { ...a, visibleLines } : a
      ),
    }));
    showToast('Permisos de líneas actualizados');
  };

  const handleToggleAgentStatus = (agentId: string) => {
    setState((prev) => ({
      ...prev,
      agents: prev.agents.map((a) =>
        a.id === agentId ? { ...a, active: !a.active } : a
      ),
    }));
  };

  const handleResetPassword = (agentId: string) => {
    const agent = state.agents.find((a) => a.id === agentId);
    showToast(`Contraseña temporal actualizada para ${agent?.name || 'agente'}`);
  };

  // Settings handlers
  const handleSelectAIModel = (model: AIModelId) => {
    setState((prev) => ({ ...prev, selectedAIModel: model }));
    showToast(`Modelo lector actualizado a ${model.toUpperCase()}`);
  };

  const handleToggleAutoEscalate = () => {
    setState((prev) => ({
      ...prev,
      autoEscalateAI: !prev.autoEscalateAI,
    }));
  };

  const handleTestNetwork = (id: 'Red principal' | 'Z1') => {
    setState((prev) => ({
      ...prev,
      networks: prev.networks.map((n) =>
        n.id === id ? { ...n, scaleOSStatus: 'Conectado (demo)' } : n
      ),
    }));
    showToast(`ScaleOS conectado en ${id}`);
  };

  const handleUpdateEvolutionConfig = (url: string, qrDemo: boolean) => {
    setState((prev) => ({
      ...prev,
      evolutionApiUrl: url,
      qrDemoEnabled: qrDemo,
    }));
    showToast('Configuración WhatsApp / QR guardada');
  };

  const handleAddTemplate = (tpl: Omit<WhatsAppTemplate, 'id'>) => {
    setState((prev) => ({
      ...prev,
      templates: [...prev.templates, { ...tpl, id: `tpl-${Date.now()}` }],
    }));
    showToast(`Plantilla ${tpl.shortcut} agregada`);
  };

  const handleDeleteTemplate = (id: string) => {
    setState((prev) => ({
      ...prev,
      templates: prev.templates.filter((t) => t.id !== id),
    }));
    showToast('Plantilla eliminada', 'info');
  };

  // Cross-view navigation
  const handleNavigate = (section?: NavSection, targetId?: string) => {
    if (!section) return;
    setActiveSection(section);
    if (section === 'inbox' && targetId) {
      handleSelectChat(targetId);
    } else if (section === 'receipts' && targetId) {
      setSelectedReceiptId(targetId);
    } else if (section === 'settings' && targetId === 'networks') {
      setSettingsTab('networks');
    }
  };

  return (
    <div className="min-h-screen flex bg-canvas text-text-1">
      <Sidebar
        activeSection={activeSection}
        onSelectSection={setActiveSection}
        networkFilter={networkFilter}
        onChangeNetwork={setNetworkFilter}
        roleView={roleView}
        onChangeRoleView={(r) => {
          setRoleView(r);
          showToast(`Vista cambiada a ${r}`, 'info');
        }}
        availability={availability}
        onChangeAvailability={(st) => {
          setAvailability(st);
          showToast(`Estado: ${st}`, 'info');
        }}
        pendingReceiptsCount={pendingReceiptsCount}
        problemLinesCount={problemLinesCount}
        onOpenCommandPalette={() => setCommandOpen(true)}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeSection}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.14, ease: [0.2, 0, 0, 1] }}
            className="flex-1 min-w-0 flex flex-col"
          >
            {activeSection === 'inbox' && (
              <InboxView
                chats={state.chats}
                selectedChatId={selectedChatId}
                onSelectChat={handleSelectChat}
                networkFilter={networkFilter}
                roleView={roleView}
                templates={state.templates}
                onSendMessage={handleSendMessage}
                onSimulateAttachment={handleSimulateAttachment}
                onRegisterCharge={handleRegisterCharge}
                onAddNote={handleAddNote}
                onToggleVip={handleToggleVip}
                onAddTag={handleAddTag}
                onRemoveTag={handleRemoveTag}
                onOpenReceiptDetail={(receiptId) => {
                  setActiveSection('receipts');
                  setSelectedReceiptId(receiptId);
                }}
              />
            )}

            {activeSection === 'receipts' && (
              <ReceiptsView
                receipts={state.receipts}
                networkFilter={networkFilter}
                selectedAIModel={state.selectedAIModel}
                selectedReceiptId={selectedReceiptId}
                onSelectReceiptId={setSelectedReceiptId}
                onApproveReceipts={handleApproveReceipts}
                onRejectReceipt={handleRejectReceipt}
                onReanalyzeReceipt={handleReanalyzeReceipt}
                onJumpToChat={(chatId) => {
                  setActiveSection('inbox');
                  handleSelectChat(chatId);
                }}
                onRefresh={() =>
                  showToast('Cola de comprobantes sincronizada', 'info')
                }
              />
            )}

            {activeSection === 'performance' && (
              <PerformanceView
                networkFilter={networkFilter}
                onChangeNetwork={setNetworkFilter}
                livePendingCount={pendingReceiptsCount}
                liveApprovedDelta={liveApprovedDelta}
              />
            )}

            {activeSection === 'lines' && (
              <LinesView
                lines={state.lines}
                networkFilter={networkFilter}
                webhookVerifiedAt={state.webhookVerifiedAt}
                onRefreshLines={() =>
                  showToast('Estado de líneas actualizado', 'info')
                }
                onReconnectLine={handleReconnectLine}
                onReregisterLine={handleReregisterLine}
                onToggleArchiveLine={handleToggleArchiveLine}
                onAddLine={handleAddLine}
                onVerifyWebhook={handleVerifyWebhook}
              />
            )}

            {activeSection === 'agents' && (
              <AgentsView
                agents={state.agents}
                activities={state.activities}
                lines={state.lines}
                networkFilter={networkFilter}
                onAddAgent={handleAddAgent}
                onUpdateAgentLines={handleUpdateAgentLines}
                onToggleAgentStatus={handleToggleAgentStatus}
                onResetPassword={handleResetPassword}
                onOpenActivityTarget={handleNavigate}
              />
            )}

            {activeSection === 'settings' && (
              <SettingsView
                initialTab={settingsTab}
                selectedAIModel={state.selectedAIModel}
                autoEscalateAI={state.autoEscalateAI}
                networks={state.networks}
                templates={state.templates}
                evolutionApiUrl={state.evolutionApiUrl}
                qrDemoEnabled={state.qrDemoEnabled}
                onSelectAIModel={handleSelectAIModel}
                onToggleAutoEscalate={handleToggleAutoEscalate}
                onTestNetwork={handleTestNetwork}
                onUpdateEvolutionConfig={handleUpdateEvolutionConfig}
                onAddTemplate={handleAddTemplate}
                onDeleteTemplate={handleDeleteTemplate}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      <CommandPalette
        open={commandOpen}
        onClose={() => setCommandOpen(false)}
        state={state}
        onNavigate={handleNavigate}
      />

      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: 0.16 }}
            className="fixed bottom-5 right-5 z-50 rounded-[10px] border border-border-strong bg-surface-2 px-4 py-2.5 shadow-2xl flex items-center gap-2.5"
          >
            {toast.tone === 'info' ? (
              <Info className="w-4 h-4 text-accent-soft shrink-0" />
            ) : (
              <CheckCircle2 className="w-4 h-4 text-success shrink-0" />
            )}
            <span className="font-label text-[13px] font-medium text-text-1">
              {toast.text}
            </span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

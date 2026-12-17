'use client';

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { CheckCircle2, Info } from 'lucide-react';
import {
  AgentItem,
  CRMState,
  LineProvider,
  NavSection,
  NetworkFilter,
} from '@/lib/types';
import {
  INITIAL_CRM_STATE,
  formatMoney,
  getPerformanceDataset,
} from '@/lib/seed-data';
import Sidebar from './Sidebar';
import CommandPalette from './CommandPalette';
import InboxView from './views/InboxView';
import ReceiptsView from './views/ReceiptsView';
import AgendaView from './views/AgendaView';
import PerformanceView from './views/PerformanceView';
import LinesView from './views/LinesView';
import AgentsView from './views/AgentsView';
import PlansView from './views/PlansView';
import SettingsView from './views/SettingsView';
import ProfileView from './views/ProfileView';
import RoasCalculatorModal from './views/RoasCalculatorModal';

const STORAGE_KEY = 'vertice_casino_crm_v2';

interface ToastMessage {
  id: string;
  text: string;
  tone?: 'success' | 'info';
}

export default function CRMApp() {
  const [state, setState] = useState<CRMState>(INITIAL_CRM_STATE);
  const [hydrated, setHydrated] = useState(false);

  const [activeSection, setActiveSection] = useState<NavSection>('inbox');
  const [previousSection, setPreviousSection] =
    useState<NavSection>('settings');
  const [networkFilter, setNetworkFilter] = useState<NetworkFilter>('all');
  const [commandOpen, setCommandOpen] = useState(false);
  const [roasModalOpen, setRoasModalOpen] = useState(false);

  const [selectedChatId, setSelectedChatId] = useState<string>('chat-mateo');
  const [selectedReceiptId, setSelectedReceiptId] = useState<string | null>(
    null
  );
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

  useEffect(() => {
    const timer = setTimeout(() => {
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as CRMState;
          if (
            parsed &&
            parsed.userProfile &&
            Array.isArray(parsed.chats) &&
            Array.isArray(parsed.receipts) &&
            Array.isArray(parsed.trackingEvents)
          ) {
            setState(parsed);
          }
        }
      } catch {
        // Ignore invalid persisted state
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
      // Ignore quota errors
    }
  }, [state, hydrated]);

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

  const currentActorName = state.userProfile.name;

  const selectSection = useCallback(
    (next: NavSection) => {
      if (next === 'profile' && activeSection !== 'profile') {
        setPreviousSection(activeSection);
      }
      setActiveSection(next);
    },
    [activeSection]
  );

  const unreadChatsCount = useMemo(() => {
    return state.chats
      .filter((c) => networkFilter === 'all' || c.network === networkFilter)
      .reduce((acc, c) => acc + (c.unreadCount > 0 ? 1 : 0), 0);
  }, [state.chats, networkFilter]);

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
      chats: prev.chats.map((c) =>
        c.id !== chatId
          ? c
          : {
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
            }
      ),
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
      chats: prev.chats.map((c) =>
        c.id !== chatId
          ? c
          : {
              ...c,
              lastMessage: `Comprobante adjunto (${opId})`,
              lastTime: time,
              messages: [
                ...c.messages,
                {
                  id: `msg-${Date.now()}`,
                  sender: 'client',
                  text: 'Te adjunto comprobante de transferencia recién hecha.',
                  timestamp: time,
                  receiptEmbed: {
                    receiptId,
                    amountLabel: '$35k',
                    amount,
                    statusLabel: '$ 35.000 · Pendiente IA',
                    bank: 'Banco del Sur',
                    operationId: opId,
                    aiConfidence: 96,
                  },
                },
              ],
            }
      ),
      receipts: [
        {
          id: receiptId,
          operationId: opId,
          clientName: chat.clientName,
          chatId: chat.id,
          summaryAI:
            'Transferencia validable de $ 35.000 leída por motor IA.',
          agentName: currentActorName,
          network: chat.network,
          lineName: chat.lineName,
          amount,
          amountDisplay: formatMoney(amount, prev.currency, prev.usdRate),
          bank: 'Banco del Sur',
          holderName: chat.clientName,
          destinationAlias: 'vertice.lounge.ar',
          extractedDate: `16/12/2026 ${time}`,
          confidence: 96,
          warnings: [],
          waitLabel: 'Ahora',
          status: 'pending',
          metaCapiStatus: 'En espera',
        },
        ...prev.receipts,
      ],
    }));

    showToast(`Comprobante ${opId} enviado a Comprobantes IA`);
  };

  const handleRegisterCharge = (
    chatId: string,
    amount: number,
    bonusPct: number,
    bank: string,
    operationId: string,
    sendMetaPurchase: boolean
  ) => {
    const time = nowHHMM();
    const chat = state.chats.find((c) => c.id === chatId);
    if (!chat) return;
    const bonusAmount = Math.round(amount * (bonusPct / 100));
    const totalCredited = amount + bonusAmount;
    const evtId = `evt_meta_${Math.floor(992100 + Math.random() * 899)}`;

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
          commercialStatus: 'Venta',
          unanswered: false,
          status: 'Resuelto',
          lastMessage: `Carga acreditada: ${formatMoney(
            totalCredited,
            prev.currency,
            prev.usdRate
          )} (${operationId})`,
          lastTime: time,
          messages: [
            ...c.messages,
            {
              id: `msg-${Date.now()}`,
              sender: 'agent',
              text: `¡Acreditado! Sumamos ${formatMoney(
                amount,
                prev.currency,
                prev.usdRate
              )}${bonusPct > 0 ? ` + ${bonusPct}% bono` : ''} (${bank} · ${operationId}).`,
              timestamp: time,
              readStatus: 'Leído',
            },
          ],
        };
      }),
      trackingEvents: [
        {
          id: `trk-${Date.now()}`,
          type: 'sale',
          code: chat.trackingCode,
          source:
            chat.adSource === 'IG Reels'
              ? 'ig'
              : chat.adSource === 'FB Ads'
                ? 'fb'
                : 'direct',
          campaignName: chat.campaignName,
          title: `${chat.clientName} · Carga confirmada`,
          subtitle: `${bank} · ${operationId}${
            sendMetaPurchase ? ` · Purchase enviado (${evtId})` : ''
          }`,
          phone: chat.phone,
          clientName: chat.clientName,
          amount,
          metaCapiSent: sendMetaPurchase,
          metaEventName: sendMetaPurchase ? 'Purchase' : undefined,
          fbclid: chat.fbclid,
          network: chat.network,
          lineName: chat.lineName,
          dateGroup: 'Miércoles, 16 De Diciembre De 2026',
          timestamp: `${time} h`,
          chatId: chat.id,
        },
        ...prev.trackingEvents,
      ],
      agents: prev.agents.map((ag) =>
        ag.isCurrentUser || ag.name === currentActorName
          ? {
              ...ag,
              closedSalesToday: ag.closedSalesToday + 1,
              loadedToday: ag.loadedToday + amount,
            }
          : ag
      ),
      activities: [
        {
          id: `act-${Date.now()}`,
          dateGroup: '16/12/2026',
          timestamp: time,
          actor: currentActorName,
          category: sendMetaPurchase ? 'meta_capi' : 'charge',
          description: `acreditó ${formatMoney(
            amount,
            prev.currency,
            prev.usdRate
          )} (${operationId}) a ${chat.clientName}${
            sendMetaPurchase ? ` y disparó Purchase a Meta (${evtId})` : ''
          }`,
          tone: sendMetaPurchase ? 'amethyst' : 'emerald',
          targetSection: 'inbox',
          targetId: chatId,
        },
        ...prev.activities,
      ],
    }));

    showToast(
      sendMetaPurchase
        ? `Carga acreditada y evento Purchase enviado a Meta CAPI`
        : `Carga de ${formatMoney(amount, state.currency, state.usdRate)} acreditada`
    );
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

  const handleAddTag = (chatId: string, tag: string) => {
    setState((prev) => ({
      ...prev,
      chats: prev.chats.map((c) =>
        c.id === chatId && !c.tags.includes(tag)
          ? {
              ...c,
              tags: [...c.tags, tag],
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
            }
          : c
      ),
    }));
  };

  // Receipts handlers
  const handleApproveReceipts = (
    ids: string[],
    customAmount?: number,
    sendMetaCapi = true
  ) => {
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
        const evtId = sendMetaCapi
          ? `evt_meta_${Math.floor(992100 + Math.random() * 899)}`
          : undefined;
        return {
          ...r,
          amount: finalAmt,
          amountDisplay: formatMoney(finalAmt, prev.currency, prev.usdRate),
          status: 'approved' as const,
          warnings: [],
          waitLabel: 'Aprobado',
          waitUrgent: false,
          metaCapiStatus: sendMetaCapi
            ? ('Enviado ✓' as const)
            : ('Omitido' as const),
          metaEventId: evtId,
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
          commercialStatus: 'Venta' as const,
          status: 'Resuelto' as const,
          unanswered: false,
          messages: c.messages.map((m) =>
            m.receiptEmbed && ids.includes(m.receiptEmbed.receiptId)
              ? {
                  ...m,
                  receiptEmbed: {
                    ...m.receiptEmbed,
                    statusLabel: `${formatMoney(
                      customAmount ?? m.receiptEmbed.amount,
                      prev.currency,
                      prev.usdRate
                    )} · Aprobado`,
                  },
                }
              : m
          ),
        };
      });

      const newTracking = targets.map((t) => {
        const matchedChat = prev.chats.find((c) => c.id === t.chatId);
        const amt = customAmount ?? t.amount ?? 0;
        return {
          id: `trk-${Date.now()}-${t.id}`,
          type: 'sale' as const,
          code: matchedChat?.trackingCode || '#VRT99012',
          source:
            matchedChat?.adSource === 'IG Reels'
              ? ('ig' as const)
              : matchedChat?.adSource === 'FB Ads'
                ? ('fb' as const)
                : ('direct' as const),
          campaignName:
            matchedChat?.campaignName || 'Campaña Principal · Meta Ads',
          title: `${t.clientName} · Carga confirmada`,
          subtitle: `${t.bank} · ${t.operationId}${
            sendMetaCapi ? ' · Purchase enviado a Meta CAPI' : ''
          }`,
          phone: matchedChat?.phone,
          clientName: t.clientName,
          amount: amt,
          metaCapiSent: sendMetaCapi,
          metaEventName: sendMetaCapi ? ('Purchase' as const) : undefined,
          fbclid: matchedChat?.fbclid || 'IwZXh0bgNhZW0_CAPI',
          network: t.network,
          lineName: t.lineName,
          dateGroup: 'Miércoles, 16 De Diciembre De 2026',
          timestamp: `${time} h`,
          chatId: t.chatId,
          receiptId: t.id,
        };
      });

      const newActivities = targets.map((t) => {
        const amt = customAmount ?? t.amount ?? 0;
        return {
          id: `act-${Date.now()}-${t.id}`,
          dateGroup: '16/12/2026',
          timestamp: time,
          actor: currentActorName,
          category: sendMetaCapi ? ('meta_capi' as const) : ('charge' as const),
          description: `confirmó ${t.operationId} (${formatMoney(
            amt,
            prev.currency,
            prev.usdRate
          )}) para ${t.clientName}${
            sendMetaCapi ? ' y envió Purchase a Meta CAPI' : ''
          }`,
          tone: sendMetaCapi ? ('amethyst' as const) : ('emerald' as const),
          targetSection: 'receipts' as const,
          targetId: t.id,
        };
      });

      return {
        ...prev,
        receipts: updatedReceipts,
        chats: updatedChats,
        trackingEvents: [...newTracking, ...prev.trackingEvents],
        agents: prev.agents.map((ag) =>
          ag.isCurrentUser || ag.name === currentActorName
            ? {
                ...ag,
                closedSalesToday: ag.closedSalesToday + targets.length,
                loadedToday: ag.loadedToday + addedTotal,
              }
            : ag
        ),
        activities: [...newActivities, ...prev.activities],
      };
    });

    showToast(
      sendMetaCapi
        ? `Confirmado y evento Purchase disparado a Meta CAPI`
        : `${targets.length} comprobante(s) aprobados`
    );
  };

  const handleRejectReceipt = (id: string, reason: string) => {
    const target = state.receipts.find((r) => r.id === id);
    if (!target) return;
    const time = nowHHMM();
    setState((prev) => ({
      ...prev,
      receipts: prev.receipts.map((r) =>
        r.id === id
          ? {
              ...r,
              status: 'invalid',
              metaCapiStatus: 'Omitido',
              rejectionReason: reason,
              warnings: [{ label: reason, tone: 'ruby' }],
              waitUrgent: false,
            }
          : r
      ),
      activities: [
        {
          id: `act-${Date.now()}`,
          dateGroup: '16/12/2026',
          timestamp: time,
          actor: currentActorName,
          category: 'reject',
          description: `rechazó el comprobante ${target.operationId} de ${target.clientName} (${reason})`,
          tone: 'ruby',
          targetSection: 'receipts',
          targetId: target.id,
        },
        ...prev.activities,
      ],
    }));
    showToast(`Comprobante ${target.operationId} rechazado`, 'info');
  };

  const handleReanalyzeReceipt = (id: string) => {
    const model = state.selectedAIModel;
    const modelName =
      model === 'fast-ocr'
        ? 'OCR Rápido v2'
        : model === 'precision-vision'
          ? 'Visión Precisión'
          : 'Auditoría Pro';

    setState((prev) => ({
      ...prev,
      receipts: prev.receipts.map((r) => {
        if (r.id !== id) return r;
        if (r.amount === null) {
          return {
            ...r,
            amount: 32000,
            amountDisplay: formatMoney(32000, prev.currency, prev.usdRate),
            confidence: 95,
            summaryAI: `Re-lectura con ${modelName}: transferencia verificada de $ 32.000 hacia alias vertice.lounge.ar.`,
            warnings: [],
          };
        }
        return {
          ...r,
          confidence: Math.min(99, r.confidence + 4),
          summaryAI: `${r.summaryAI} (Verificado con ${modelName})`,
        };
      }),
    }));
    showToast(`Re-análisis completado con ${modelName}`);
  };

  // Lines handlers
  const handleExtendLine = (id: string, days: number) => {
    if (days > state.availableDays) {
      showToast('No tenés suficientes días disponibles en tu saldo', 'info');
      return;
    }
    const line = state.lines.find((l) => l.id === id);
    if (!line) return;
    const time = nowHHMM();

    setState((prev) => ({
      ...prev,
      availableDays: prev.availableDays - days,
      lines: prev.lines.map((l) =>
        l.id === id
          ? {
              ...l,
              daysRemaining: l.daysRemaining + days,
              status: l.status === 'Pausada' ? 'Activa' : l.status,
            }
          : l
      ),
      dayLedger: [
        {
          id: `led-${Date.now()}`,
          date: '16/12/2026',
          type: 'consumo',
          description: `Extensión ${days} días · ${line.name}`,
          deltaDays: -days,
        },
        ...prev.dayLedger,
      ],
      activities: [
        {
          id: `act-${Date.now()}`,
          dateGroup: '16/12/2026',
          timestamp: time,
          actor: currentActorName,
          category: 'system',
          description: `extendió ${days} días la vigencia de ${line.name}`,
          tone: 'normal',
          targetSection: 'lines',
          targetId: id,
        },
        ...prev.activities,
      ],
    }));
    showToast(`${line.name} extendida +${days} días`);
  };

  const handleRedirectLine = (
    id: string,
    weight: number,
    targetLineId?: string
  ) => {
    const line = state.lines.find((l) => l.id === id);
    if (!line) return;
    setState((prev) => ({
      ...prev,
      lines: prev.lines.map((l) => {
        if (l.id === id) return { ...l, trafficWeight: weight };
        if (targetLineId && l.id === targetLineId && weight < 50) {
          return {
            ...l,
            trafficWeight: Math.min(100, l.trafficWeight + (50 - weight)),
          };
        }
        return l;
      }),
    }));
    showToast(`Tráfico de ${line.name} ajustado al ${weight}%`);
  };

  const handleTogglePauseLine = (id: string) => {
    const line = state.lines.find((l) => l.id === id);
    if (!line) return;
    const nextStatus = line.status === 'Pausada' ? 'Activa' : 'Pausada';
    setState((prev) => ({
      ...prev,
      lines: prev.lines.map((l) =>
        l.id === id ? { ...l, status: nextStatus } : l
      ),
    }));
    showToast(`Línea ${line.name}: ${nextStatus}`, 'info');
  };

  const handleReregisterLine = (id: string) => {
    const line = state.lines.find((l) => l.id === id);
    if (!line) return;
    const time = nowHHMM();
    setState((prev) => ({
      ...prev,
      lines: prev.lines.map((l) =>
        l.id === id
          ? {
              ...l,
              status: 'Activa',
              quality: 'Media',
              issueMessage: undefined,
              issueType: undefined,
              trafficWeight: 25,
              lastSyncDate: '16/12',
            }
          : l
      ),
      activities: [
        {
          id: `act-${Date.now()}`,
          dateGroup: '16/12/2026',
          timestamp: time,
          actor: currentActorName,
          category: 'system',
          description: `re-registró la línea ${line.name} y restauró el envío`,
          tone: 'emerald',
          targetSection: 'lines',
          targetId: id,
        },
        ...prev.activities,
      ],
    }));
    showToast(`${line.name} re-registrada y activa`);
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
      line.archived ? `${line.name} reactivada` : `${line.name} desactivada`,
      'info'
    );
  };

  const handleDistributeDays = (daysPerLine: number) => {
    const actives = state.lines.filter((l) => !l.archived);
    const totalNeeded = actives.length * daysPerLine;
    if (totalNeeded > state.availableDays) {
      showToast(
        `Necesitás ${totalNeeded} días y tenés ${state.availableDays} disponibles`,
        'info'
      );
      return;
    }
    setState((prev) => ({
      ...prev,
      availableDays: prev.availableDays - totalNeeded,
      lines: prev.lines.map((l) =>
        !l.archived ? { ...l, daysRemaining: l.daysRemaining + daysPerLine } : l
      ),
      dayLedger: [
        {
          id: `led-${Date.now()}`,
          date: '16/12/2026',
          type: 'consumo',
          description: `Distribución +${daysPerLine}d a ${actives.length} líneas activas`,
          deltaDays: -totalNeeded,
        },
        ...prev.dayLedger,
      ],
    }));
    showToast(`+${daysPerLine} días distribuidos a ${actives.length} líneas`);
  };

  const handleAddLine = (
    name: string,
    phone: string,
    network: 'Red Principal' | 'Red Norte',
    provider: LineProvider
  ) => {
    const newId = `line-${Date.now()}`;
    const time = nowHHMM();
    setState((prev) => ({
      ...prev,
      lines: [
        {
          id: newId,
          name,
          phone,
          network,
          provider,
          status: 'Activa',
          quality: 'Alta',
          dailySent: 0,
          dailyLimit: provider === 'Meta Cloud API' ? 500 : 250,
          waNameStatus: 'Aprobado',
          chatsCount: 0,
          lastSyncDate: '16/12',
          expiresAt: '26 de dic de 2026',
          daysRemaining: 10,
          trafficWeight: 33,
          archived: false,
        },
        ...prev.lines,
      ],
      activities: [
        {
          id: `act-${Date.now()}`,
          dateGroup: '16/12/2026',
          timestamp: time,
          actor: currentActorName,
          category: 'system',
          description: `vinculó la nueva línea ${name} (${provider})`,
          tone: 'emerald',
          targetSection: 'lines',
          targetId: newId,
        },
        ...prev.activities,
      ],
    }));
    showToast(`Línea ${name} conectada a la rotación`);
  };

  // Plans / Days handlers
  const handleBuyDays = (days: number, amountUSD: number, label: string) => {
    setState((prev) => ({
      ...prev,
      availableDays: prev.availableDays + days,
      dayLedger: [
        {
          id: `led-${Date.now()}`,
          date: '16/12/2026',
          type: 'compra',
          description: label,
          deltaDays: days,
          amountUSD,
        },
        ...prev.dayLedger,
      ],
    }));
    showToast(`+${days} días acreditados al saldo`);
  };

  const handleSendDays = (days: number, recipient: string) => {
    setState((prev) => ({
      ...prev,
      availableDays: Math.max(0, prev.availableDays - days),
      dayLedger: [
        {
          id: `led-${Date.now()}`,
          date: '16/12/2026',
          type: 'envio',
          description: `Envío de saldo a ${recipient}`,
          deltaDays: -days,
        },
        ...prev.dayLedger,
      ],
    }));
    showToast(`${days} días transferidos a ${recipient}`);
  };

  // Agents handlers
  const handleAddAgent = (agent: Omit<AgentItem, 'id'>) => {
    const id = `ag-${Date.now()}`;
    const time = nowHHMM();
    setState((prev) => ({
      ...prev,
      agents: [...prev.agents, { ...agent, id }],
      activities: [
        {
          id: `act-${Date.now()}`,
          dateGroup: '16/12/2026',
          timestamp: time,
          actor: currentActorName,
          category: 'system',
          description: `dio de alta a ${agent.name} (${agent.role}) en ${agent.network}`,
          tone: 'normal',
          targetSection: 'agents',
          targetId: id,
        },
        ...prev.activities,
      ],
    }));
    showToast(`Operador ${agent.name} creado`);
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

  // Navigation helper
  const handleNavigate = (section?: NavSection, targetId?: string) => {
    if (!section) return;
    selectSection(section);
    if (section === 'inbox' && targetId) {
      handleSelectChat(targetId);
    } else if (section === 'receipts' && targetId) {
      setSelectedReceiptId(targetId);
    }
  };

  const livePerfDefaults = useMemo(() => {
    const d = getPerformanceDataset('30 días', networkFilter);
    return {
      adSpend: d.adSpend,
      conversations: d.chatsCount,
      sales: d.totalCharges,
      revenue: d.totalLoaded + liveApprovedDelta,
    };
  }, [networkFilter, liveApprovedDelta]);

  return (
    <div className="h-screen overflow-hidden flex bg-canvas text-text-1">
      <Sidebar
        activeSection={activeSection}
        onSelectSection={selectSection}
        networkFilter={networkFilter}
        onChangeNetwork={setNetworkFilter}
        userProfile={state.userProfile}
        unreadChatsCount={unreadChatsCount}
        pendingReceiptsCount={pendingReceiptsCount}
        problemLinesCount={problemLinesCount}
        availableDays={state.availableDays}
        onOpenCommandPalette={() => setCommandOpen(true)}
        onOpenRoasCalculator={() => setRoasModalOpen(true)}
      />

      <div className="flex-1 min-w-0 h-screen overflow-hidden flex flex-col">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeSection}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.14, ease: [0.2, 0, 0, 1] }}
            className="flex-1 min-w-0 h-screen overflow-hidden flex flex-col"
          >
            {activeSection === 'inbox' && (
              <InboxView
                chats={state.chats}
                selectedChatId={selectedChatId}
                onSelectChat={handleSelectChat}
                networkFilter={networkFilter}
                currentAgentName={currentActorName}
                currency={state.currency}
                usdRate={state.usdRate}
                templates={state.templates}
                onSendMessage={handleSendMessage}
                onSimulateAttachment={handleSimulateAttachment}
                onRegisterCharge={handleRegisterCharge}
                onAddNote={handleAddNote}
                onAddTag={handleAddTag}
                onRemoveTag={handleRemoveTag}
                onOpenReceiptDetail={(receiptId) => {
                  selectSection('receipts');
                  setSelectedReceiptId(receiptId);
                }}
              />
            )}

            {activeSection === 'receipts' && (
              <ReceiptsView
                receipts={state.receipts}
                networkFilter={networkFilter}
                selectedAIModel={state.selectedAIModel}
                currency={state.currency}
                usdRate={state.usdRate}
                selectedReceiptId={selectedReceiptId}
                onSelectReceiptId={setSelectedReceiptId}
                onApproveReceipts={handleApproveReceipts}
                onRejectReceipt={handleRejectReceipt}
                onReanalyzeReceipt={handleReanalyzeReceipt}
                onJumpToChat={(chatId) => {
                  selectSection('inbox');
                  handleSelectChat(chatId);
                }}
                onRefresh={() =>
                  showToast('Cola de comprobantes IA sincronizada', 'info')
                }
              />
            )}

            {activeSection === 'agenda' && (
              <AgendaView
                events={state.trackingEvents}
                networkFilter={networkFilter}
                metaAutoCapi={state.metaAutoCapi}
                currency={state.currency}
                usdRate={state.usdRate}
                onJumpToChat={(chatId) => {
                  selectSection('inbox');
                  handleSelectChat(chatId);
                }}
                onOpenReceipt={(receiptId) => {
                  selectSection('receipts');
                  setSelectedReceiptId(receiptId);
                }}
              />
            )}

            {activeSection === 'performance' && (
              <PerformanceView
                networkFilter={networkFilter}
                onChangeNetwork={setNetworkFilter}
                agents={state.agents}
                liveApprovedDelta={liveApprovedDelta}
                currency={state.currency}
                usdRate={state.usdRate}
                onOpenRoasCalculator={() => setRoasModalOpen(true)}
              />
            )}

            {activeSection === 'lines' && (
              <LinesView
                lines={state.lines}
                networkFilter={networkFilter}
                availableDays={state.availableDays}
                rotationMode={state.rotationMode}
                onExtendLine={handleExtendLine}
                onRedirectLine={handleRedirectLine}
                onTogglePauseLine={handleTogglePauseLine}
                onReregisterLine={handleReregisterLine}
                onToggleArchiveLine={handleToggleArchiveLine}
                onDistributeDays={handleDistributeDays}
                onAddLine={handleAddLine}
                onRefreshLines={() =>
                  showToast('Estado de líneas propias actualizado', 'info')
                }
              />
            )}

            {activeSection === 'agents' && (
              <AgentsView
                agents={state.agents}
                activities={state.activities}
                lines={state.lines}
                networkFilter={networkFilter}
                currency={state.currency}
                usdRate={state.usdRate}
                onAddAgent={handleAddAgent}
                onUpdateAgentLines={handleUpdateAgentLines}
                onToggleAgentStatus={handleToggleAgentStatus}
                onOpenActivityTarget={handleNavigate}
              />
            )}

            {activeSection === 'plans' && (
              <PlansView
                availableDays={state.availableDays}
                dayLedger={state.dayLedger}
                onBuyDays={handleBuyDays}
                onSendDays={handleSendDays}
              />
            )}

            {activeSection === 'settings' && (
              <SettingsView
                state={state}
                onUpdateMetaConfig={(pixelId, token, testCode, autoCapi) => {
                  setState((prev) => ({
                    ...prev,
                    metaPixelId: pixelId,
                    metaAccessToken: token,
                    metaTestEventCode: testCode,
                    metaAutoCapi: autoCapi,
                  }));
                  showToast('Configuración Meta Pixel & CAPI guardada');
                }}
                onTestMetaEvent={() => {
                  const time = nowHHMM();
                  const evtId = `evt_test_${Math.floor(1000 + Math.random() * 8999)}`;
                  setState((prev) => ({
                    ...prev,
                    activities: [
                      {
                        id: `act-${Date.now()}`,
                        dateGroup: '16/12/2026',
                        timestamp: time,
                        actor: currentActorName,
                        category: 'meta_capi',
                        description: `envió evento Purchase de prueba a Pixel ...${prev.metaPixelId.slice(
                          -6
                        )} (${evtId})`,
                        tone: 'amethyst',
                        targetSection: 'settings',
                      },
                      ...prev.activities,
                    ],
                  }));
                  showToast(`Evento Purchase de prueba recibido (${evtId})`);
                }}
                onUpdateAIModelConfig={(model, threshold, autoRetry) => {
                  setState((prev) => ({
                    ...prev,
                    selectedAIModel: model,
                    aiConfidenceThreshold: threshold,
                    aiAutoRetry: autoRetry,
                  }));
                  showToast('Motor lector IA actualizado');
                }}
                onUpdateRotationAndEvo={(evoUrl, rotationMode) => {
                  setState((prev) => ({
                    ...prev,
                    evolutionApiUrl: evoUrl,
                    rotationMode,
                  }));
                  showToast('Rotación y Evolution API guardadas');
                }}
                onUpdateWebhook={(url, enabled) => {
                  setState((prev) => ({
                    ...prev,
                    outboundWebhookUrl: url,
                    outboundWebhookEnabled: enabled,
                  }));
                  showToast('Webhook saliente actualizado');
                }}
                onTestWebhook={() =>
                  showToast('Webhook respondió 200 OK en 118 ms')
                }
                onUpdateCurrency={(currency, usdRate) => {
                  setState((prev) => ({ ...prev, currency, usdRate }));
                  showToast(`Moneda cambiada a ${currency}`);
                }}
                onAddTemplate={(tpl) => {
                  setState((prev) => ({
                    ...prev,
                    templates: [
                      ...prev.templates,
                      { ...tpl, id: `tpl-${Date.now()}` },
                    ],
                  }));
                  showToast(`Plantilla ${tpl.shortcut} agregada`);
                }}
                onDeleteTemplate={(id) => {
                  setState((prev) => ({
                    ...prev,
                    templates: prev.templates.filter((t) => t.id !== id),
                  }));
                  showToast('Plantilla eliminada', 'info');
                }}
                onNavigate={selectSection}
              />
            )}

            {activeSection === 'profile' && (
              <ProfileView
                userProfile={state.userProfile}
                onBack={() =>
                  setActiveSection(
                    previousSection === 'profile' ? 'settings' : previousSection
                  )
                }
                onUpdateName={(name) => {
                  setState((prev) => ({
                    ...prev,
                    userProfile: { ...prev.userProfile, name },
                    agents: prev.agents.map((ag) =>
                      ag.isCurrentUser ? { ...ag, name } : ag
                    ),
                  }));
                  showToast('Nombre actualizado');
                }}
                onUpdateWhatsApp={(whatsapp) => {
                  setState((prev) => ({
                    ...prev,
                    userProfile: { ...prev.userProfile, whatsapp },
                  }));
                  showToast('WhatsApp de contacto guardado');
                }}
                onUpdateEmail={(email) => {
                  setState((prev) => ({
                    ...prev,
                    userProfile: {
                      ...prev.userProfile,
                      email,
                      emailConfirmed: false,
                    },
                    agents: prev.agents.map((ag) =>
                      ag.isCurrentUser ? { ...ag, email } : ag
                    ),
                  }));
                  showToast('Email actualizado — pendiente de confirmación');
                }}
                onResendConfirmation={() => {
                  showToast(
                    `Correo de confirmación enviado a ${state.userProfile.email}`,
                    'info'
                  );
                }}
                onChangePassword={() => {
                  showToast('Contraseña actualizada correctamente');
                }}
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

      <RoasCalculatorModal
        open={roasModalOpen}
        onClose={() => setRoasModalOpen(false)}
        currency={state.currency}
        usdRate={state.usdRate}
        liveDefaults={livePerfDefaults}
      />

      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: 0.16 }}
            className="fixed bottom-5 right-5 z-50 rounded-xl border border-gold/30 bg-surface-2 px-4 py-2.5 shadow-2xl flex items-center gap-2.5"
          >
            {toast.tone === 'info' ? (
              <Info className="w-4 h-4 text-gold shrink-0" />
            ) : (
              <CheckCircle2 className="w-4 h-4 text-emerald shrink-0" />
            )}
            <span className="text-[13px] font-medium text-text-1">
              {toast.text}
            </span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

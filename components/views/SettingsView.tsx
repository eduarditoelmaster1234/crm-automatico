'use client';

import React, { useState } from 'react';
import {
  Sparkles,
  QrCode,
  Webhook,
  DollarSign,
  FileText,
  ChevronRight,
  Crown,
  Send,
  Plus,
  Trash2,
  Check,
  Target,
} from 'lucide-react';
import { AIModelId, CRMState, NavSection, WhatsAppTemplate } from '@/lib/types';

interface SettingsViewProps {
  state: CRMState;
  onUpdateMetaConfig: (
    pixelId: string,
    accessToken: string,
    testEventCode: string,
    autoCapi: boolean
  ) => void;
  onTestMetaEvent: () => void;
  onUpdateAIModelConfig: (
    model: AIModelId,
    threshold: number,
    autoRetry: boolean
  ) => void;
  onUpdateRotationAndEvo: (
    evoUrl: string,
    rotationMode: CRMState['rotationMode']
  ) => void;
  onUpdateWebhook: (url: string, enabled: boolean) => void;
  onTestWebhook: () => void;
  onUpdateCurrency: (currency: 'ARS' | 'USD', usdRate: number) => void;
  onAddTemplate: (tpl: Omit<WhatsAppTemplate, 'id'>) => void;
  onDeleteTemplate: (id: string) => void;
  onNavigate: (section: NavSection) => void;
}

type SettingsPanel =
  | 'grid'
  | 'meta'
  | 'ai'
  | 'whatsapp'
  | 'webhooks'
  | 'currency'
  | 'templates';

export default function SettingsView({
  state,
  onUpdateMetaConfig,
  onTestMetaEvent,
  onUpdateAIModelConfig,
  onUpdateRotationAndEvo,
  onUpdateWebhook,
  onTestWebhook,
  onUpdateCurrency,
  onAddTemplate,
  onDeleteTemplate,
  onNavigate,
}: SettingsViewProps) {
  const [panel, setPanel] = useState<SettingsPanel>('grid');

  // Local form mirrors for smooth editing
  const [pixelId, setPixelId] = useState(state.metaPixelId);
  const [accessToken, setAccessToken] = useState(state.metaAccessToken);
  const [testCode, setTestCode] = useState(state.metaTestEventCode);
  const [autoCapi, setAutoCapi] = useState(state.metaAutoCapi);

  const [aiModel, setAiModel] = useState<AIModelId>(state.selectedAIModel);
  const [aiThreshold, setAiThreshold] = useState(state.aiConfidenceThreshold);
  const [aiAutoRetry, setAiAutoRetry] = useState(state.aiAutoRetry);

  const [evoUrl, setEvoUrl] = useState(state.evolutionApiUrl);
  const [rotMode, setRotMode] = useState(state.rotationMode);

  const [webhookUrl, setWebhookUrl] = useState(state.outboundWebhookUrl);
  const [webhookEnabled, setWebhookEnabled] = useState(
    state.outboundWebhookEnabled
  );

  const [currency, setCurrency] = useState<'ARS' | 'USD'>(state.currency);
  const [usdRate, setUsdRate] = useState(String(state.usdRate));

  const [tplName, setTplName] = useState('');
  const [tplShortcut, setTplShortcut] = useState('/');
  const [tplCategory, setTplCategory] = useState<WhatsAppTemplate['category']>(
    'Cobranza'
  );
  const [tplContent, setTplContent] = useState('');

  const activeLinesCount = state.lines.filter(
    (l) => !l.archived && l.status === 'Activa'
  ).length;

  const handleSaveMeta = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateMetaConfig(pixelId.trim(), accessToken.trim(), testCode.trim(), autoCapi);
  };

  const handleSaveAI = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateAIModelConfig(aiModel, aiThreshold, aiAutoRetry);
  };

  const handleSaveWhatsApp = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateRotationAndEvo(evoUrl.trim(), rotMode);
  };

  const handleSaveWebhook = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateWebhook(webhookUrl.trim(), webhookEnabled);
  };

  const handleSaveCurrency = (e: React.FormEvent) => {
    e.preventDefault();
    const rate = parseFloat(usdRate) || 1180;
    onUpdateCurrency(currency, rate);
  };

  const handleCreateTemplate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!tplName.trim() || !tplContent.trim()) return;
    onAddTemplate({
      name: tplName.trim(),
      shortcut: tplShortcut.startsWith('/')
        ? tplShortcut.trim()
        : `/${tplShortcut.trim()}`,
      category: tplCategory,
      content: tplContent.trim(),
      window24h: true,
    });
    setTplName('');
    setTplShortcut('/');
    setTplContent('');
  };

  return (
    <main className="flex-1 h-screen overflow-y-auto p-6 flex flex-col gap-5">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-headline text-[22px] font-semibold tracking-tight text-text-1">
            Configuración
          </h1>
          <p className="text-[13px] text-text-2 mt-0.5">
            Todo el motor nativo de Vértice Casino CRM en un solo lugar. Tocá
            una tarjeta para editarla.
          </p>
        </div>

        {panel !== 'grid' && (
          <button
            type="button"
            onClick={() => setPanel('grid')}
            className="h-8 px-3 rounded-lg border border-white/[0.1] bg-surface-1 hover:bg-surface-2 text-[12px] font-medium text-text-1"
          >
            ← Volver a tarjetas
          </button>
        )}
      </header>

      {panel === 'grid' && (
        <>
          {/* Tu cuenta */}
          <section className="flex flex-col gap-2">
            <span className="font-mono text-[10px] uppercase tracking-widest text-text-3">
              Tu cuenta
            </span>
            <div className="rounded-xl border border-gold/25 bg-surface-1 p-4 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="h-10 w-10 rounded-lg gold-gradient text-on-gold flex items-center justify-center">
                  <Crown className="w-5 h-5" />
                </span>
                <div>
                  <p className="font-headline text-[15px] font-semibold text-text-1">
                    {state.userProfile.name} · Vértice Casino Lounge
                  </p>
                  <p className="text-[12px] text-text-2">
                    {state.userProfile.email} · Modo: Plataforma propia 100%
                    nativa
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2.5">
                <span className="rounded-full border border-emerald/35 bg-emerald/15 px-3 py-1 text-[11px] font-medium text-emerald">
                  ● Operación autónoma activa
                </span>
                <button
                  type="button"
                  onClick={() => onNavigate('profile')}
                  className="h-8 px-3 rounded-lg border border-white/[0.1] bg-surface-2 hover:bg-surface-3 hover:border-gold/30 text-[12px] font-medium text-text-1 transition-colors"
                >
                  Editar datos
                </button>
              </div>
            </div>
          </section>

          {/* Conexiones & Motores propios */}
          <section className="flex flex-col gap-2.5">
            <span className="font-mono text-[10px] uppercase tracking-widest text-text-3">
              Conexiones e infraestructura propia
            </span>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              <button
                type="button"
                onClick={() => setPanel('meta')}
                className="rounded-xl border border-white/[0.06] bg-surface-1 hover:border-amethyst/40 hover:bg-surface-2 p-4 text-left flex flex-col justify-between gap-4 transition-all"
              >
                <div className="flex items-start justify-between gap-2 w-full">
                  <div className="flex items-start gap-3">
                    <span className="h-9 w-9 rounded-lg border border-amethyst/30 bg-amethyst/15 text-amethyst flex items-center justify-center shrink-0">
                      <Target className="w-4 h-4" />
                    </span>
                    <div>
                      <p className="text-[14px] font-semibold text-text-1">
                        Pixel de Meta & CAPI
                      </p>
                      <p className="text-[12px] text-text-2 mt-0.5">
                        Envía Lead y Purchase automáticamente a Meta Ads al
                        aprobar cargas.
                      </p>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-text-3 shrink-0" />
                </div>
                <div className="pt-2.5 border-t border-white/[0.05] flex items-center justify-between text-[11px]">
                  <span className="text-amethyst font-medium">
                    ● {state.metaAutoCapi ? 'CAPI Automático' : 'Modo Manual'}
                  </span>
                  <span className="font-mono text-text-3">
                    ...{state.metaPixelId.slice(-6)}
                  </span>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setPanel('ai')}
                className="rounded-xl border border-white/[0.06] bg-surface-1 hover:border-amethyst/40 hover:bg-surface-2 p-4 text-left flex flex-col justify-between gap-4 transition-all"
              >
                <div className="flex items-start justify-between gap-2 w-full">
                  <div className="flex items-start gap-3">
                    <span className="h-9 w-9 rounded-lg border border-amethyst/30 bg-amethyst/15 text-amethyst flex items-center justify-center shrink-0">
                      <Sparkles className="w-4 h-4" />
                    </span>
                    <div>
                      <p className="text-[14px] font-semibold text-text-1">
                        Lector de comprobantes IA
                      </p>
                      <p className="text-[12px] text-text-2 mt-0.5">
                        OCR propio, umbral de confianza y detección de duplicados.
                      </p>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-text-3 shrink-0" />
                </div>
                <div className="pt-2.5 border-t border-white/[0.05] flex items-center justify-between text-[11px]">
                  <span className="text-amethyst font-medium">
                    ● Umbral {state.aiConfidenceThreshold}%
                  </span>
                  <span className="font-mono text-text-3">
                    {state.selectedAIModel}
                  </span>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setPanel('whatsapp')}
                className="rounded-xl border border-white/[0.06] bg-surface-1 hover:border-emerald/40 hover:bg-surface-2 p-4 text-left flex flex-col justify-between gap-4 transition-all"
              >
                <div className="flex items-start justify-between gap-2 w-full">
                  <div className="flex items-start gap-3">
                    <span className="h-9 w-9 rounded-lg border border-emerald/30 bg-emerald/15 text-emerald flex items-center justify-center shrink-0">
                      <QrCode className="w-4 h-4" />
                    </span>
                    <div>
                      <p className="text-[14px] font-semibold text-text-1">
                        WhatsApp / QR & Rotación
                      </p>
                      <p className="text-[12px] text-text-2 mt-0.5">
                        Evolution API propia + algoritmo de reparto entre líneas.
                      </p>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-text-3 shrink-0" />
                </div>
                <div className="pt-2.5 border-t border-white/[0.05] flex items-center justify-between text-[11px]">
                  <span className="text-emerald font-medium">
                    ● {activeLinesCount} líneas activas
                  </span>
                  <span className="text-text-3 truncate max-w-[140px]">
                    {state.rotationMode}
                  </span>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setPanel('webhooks')}
                className="rounded-xl border border-white/[0.06] bg-surface-1 hover:border-gold/35 hover:bg-surface-2 p-4 text-left flex flex-col justify-between gap-4 transition-all"
              >
                <div className="flex items-start justify-between gap-2 w-full">
                  <div className="flex items-start gap-3">
                    <span className="h-9 w-9 rounded-lg border border-white/[0.1] bg-surface-3 text-gold flex items-center justify-center shrink-0">
                      <Webhook className="w-4 h-4" />
                    </span>
                    <div>
                      <p className="text-[14px] font-semibold text-text-1">
                        Webhooks salientes
                      </p>
                      <p className="text-[12px] text-text-2 mt-0.5">
                        Notificá cargas acreditadas a tu panel externo o ERP.
                      </p>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-text-3 shrink-0" />
                </div>
                <div className="pt-2.5 border-t border-white/[0.05] flex items-center justify-between text-[11px]">
                  <span
                    className={
                      state.outboundWebhookEnabled
                        ? 'text-emerald font-medium'
                        : 'text-text-3'
                    }
                  >
                    ● {state.outboundWebhookEnabled ? 'Activo' : 'Pausado'}
                  </span>
                  <span className="font-mono text-text-3 truncate max-w-[150px]">
                    {state.outboundWebhookUrl}
                  </span>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setPanel('currency')}
                className="rounded-xl border border-white/[0.06] bg-surface-1 hover:border-gold/35 hover:bg-surface-2 p-4 text-left flex flex-col justify-between gap-4 transition-all"
              >
                <div className="flex items-start justify-between gap-2 w-full">
                  <div className="flex items-start gap-3">
                    <span className="h-9 w-9 rounded-lg border border-gold/30 bg-gold/10 text-gold flex items-center justify-center shrink-0">
                      <DollarSign className="w-4 h-4" />
                    </span>
                    <div>
                      <p className="text-[14px] font-semibold text-text-1">
                        Moneda de visualización
                      </p>
                      <p className="text-[12px] text-text-2 mt-0.5">
                        Alterná métricas en ARS o USD con tipo de cambio propio.
                      </p>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-text-3 shrink-0" />
                </div>
                <div className="pt-2.5 border-t border-white/[0.05] flex items-center justify-between text-[11px]">
                  <span className="text-emerald font-medium">
                    ● {state.currency}
                  </span>
                  <span className="font-mono text-text-3">
                    1 USD = ${state.usdRate} ARS
                  </span>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setPanel('templates')}
                className="rounded-xl border border-white/[0.06] bg-surface-1 hover:border-gold/35 hover:bg-surface-2 p-4 text-left flex flex-col justify-between gap-4 transition-all"
              >
                <div className="flex items-start justify-between gap-2 w-full">
                  <div className="flex items-start gap-3">
                    <span className="h-9 w-9 rounded-lg border border-white/[0.1] bg-surface-3 text-text-1 flex items-center justify-center shrink-0">
                      <FileText className="w-4 h-4" />
                    </span>
                    <div>
                      <p className="text-[14px] font-semibold text-text-1">
                        Plantillas rápidas (/)
                      </p>
                      <p className="text-[12px] text-text-2 mt-0.5">
                        Respuestas con atajo `/` para alias, acreditaciones y
                        bienvenida.
                      </p>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-text-3 shrink-0" />
                </div>
                <div className="pt-2.5 border-t border-white/[0.05] flex items-center justify-between text-[11px]">
                  <span className="text-gold font-medium">
                    {state.templates.length} plantillas activas
                  </span>
                  <span className="text-text-3">Bandeja de entrada</span>
                </div>
              </button>
            </div>
          </section>
        </>
      )}

      {/* Sub-panel: Pixel de Meta & CAPI */}
      {panel === 'meta' && (
        <section className="max-w-2xl rounded-xl border border-amethyst/30 bg-surface-1 p-6 flex flex-col gap-5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="font-headline text-[17px] font-semibold text-text-1">
                Pixel de Meta & Conversions API (CAPI)
              </h2>
              <p className="text-[12px] text-text-2 mt-0.5">
                Cada carga confirmada envía el evento Purchase con fbclid
                directamente a Meta Ads sin intermediarios.
              </p>
            </div>
            <button
              type="button"
              onClick={onTestMetaEvent}
              className="h-8 px-3 rounded-lg border border-amethyst/40 bg-amethyst/15 hover:bg-amethyst/25 text-[12px] font-medium text-amethyst inline-flex items-center gap-1.5 shrink-0"
            >
              <Send className="w-3.5 h-3.5" />
              Enviar evento de prueba
            </button>
          </div>

          <form onSubmit={handleSaveMeta} className="flex flex-col gap-4">
            <div>
              <label className="block text-[12px] font-medium text-text-2 mb-1">
                Meta Pixel ID
              </label>
              <input
                type="text"
                value={pixelId}
                onChange={(e) => setPixelId(e.target.value)}
                className="w-full h-9 px-3 rounded-lg border border-white/[0.08] bg-surface-2 font-mono text-[13px] text-text-1 focus:outline-none focus:border-amethyst"
              />
            </div>

            <div>
              <label className="block text-[12px] font-medium text-text-2 mb-1">
                Conversions API Access Token
              </label>
              <input
                type="password"
                value={accessToken}
                onChange={(e) => setAccessToken(e.target.value)}
                className="w-full h-9 px-3 rounded-lg border border-white/[0.08] bg-surface-2 font-mono text-[13px] text-text-1 focus:outline-none focus:border-amethyst"
              />
            </div>

            <div>
              <label className="block text-[12px] font-medium text-text-2 mb-1">
                Test Event Code (Meta Events Manager)
              </label>
              <input
                type="text"
                value={testCode}
                onChange={(e) => setTestCode(e.target.value)}
                className="w-full h-9 px-3 rounded-lg border border-white/[0.08] bg-surface-2 font-mono text-[13px] text-text-1 focus:outline-none focus:border-amethyst"
              />
            </div>

            <label className="rounded-lg border border-white/[0.06] bg-surface-2 p-3 flex items-center justify-between cursor-pointer">
              <div>
                <p className="text-[13px] font-medium text-text-1">
                  Disparo automático al aprobar comprobante
                </p>
                <p className="text-[11px] text-text-2">
                  Si está activo, el botón Confirmar envía Purchase en el acto.
                </p>
              </div>
              <input
                type="checkbox"
                checked={autoCapi}
                onChange={(e) => setAutoCapi(e.target.checked)}
                className="rounded border-amethyst bg-surface-1 text-amethyst"
              />
            </label>

            <div className="flex justify-end">
              <button
                type="submit"
                className="h-9 px-4 rounded-lg gold-gradient text-on-gold text-[12px] font-semibold inline-flex items-center gap-1.5"
              >
                <Check className="w-3.5 h-3.5" />
                Guardar configuración Meta
              </button>
            </div>
          </form>
        </section>
      )}

      {/* Sub-panel: Lector IA */}
      {panel === 'ai' && (
        <section className="max-w-2xl rounded-xl border border-amethyst/30 bg-surface-1 p-6 flex flex-col gap-5">
          <div>
            <h2 className="font-headline text-[17px] font-semibold text-text-1">
              Lector de comprobantes IA propio
            </h2>
            <p className="text-[12px] text-text-2 mt-0.5">
              Seleccioná el motor de visión y el umbral mínimo de confianza para
              detectar comprobantes adulterados o ilegibles.
            </p>
          </div>

          <form onSubmit={handleSaveAI} className="flex flex-col gap-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {(
                [
                  {
                    id: 'fast-ocr',
                    title: 'OCR Rápido v2',
                    desc: 'Lectura sub-segundo para volumen alto.',
                  },
                  {
                    id: 'precision-vision',
                    title: 'Visión Precisión',
                    desc: 'Balance óptimo para PDFs y capturas.',
                  },
                  {
                    id: 'audit-pro',
                    title: 'Auditoría Pro',
                    desc: 'Máxima detección de ediciones y duplicados.',
                  },
                ] as { id: AIModelId; title: string; desc: string }[]
              ).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setAiModel(m.id)}
                  className={`rounded-xl border p-3.5 text-left transition-all ${
                    aiModel === m.id
                      ? 'border-amethyst bg-amethyst/15'
                      : 'border-white/[0.08] bg-surface-2 hover:bg-surface-3'
                  }`}
                >
                  <p className="text-[13px] font-semibold text-text-1">
                    {m.title}
                  </p>
                  <p className="text-[11px] text-text-2 mt-1">{m.desc}</p>
                </button>
              ))}
            </div>

            <div className="rounded-lg border border-white/[0.06] bg-surface-2 p-4 flex flex-col gap-2">
              <div className="flex items-center justify-between text-[12px]">
                <span className="font-medium text-text-1">
                  Umbral mínimo de confianza IA
                </span>
                <span className="font-mono font-semibold text-amethyst tabular-nums">
                  {aiThreshold}%
                </span>
              </div>
              <input
                type="range"
                min={60}
                max={98}
                value={aiThreshold}
                onChange={(e) => setAiThreshold(Number(e.target.value))}
                className="w-full accent-[#8B5CF6]"
              />
            </div>

            <label className="rounded-lg border border-white/[0.06] bg-surface-2 p-3 flex items-center justify-between cursor-pointer">
              <div>
                <p className="text-[13px] font-medium text-text-1">
                  Re-análisis automático en capturas borrosas
                </p>
                <p className="text-[11px] text-text-2">
                  Escala automáticamente a Auditoría Pro si la confianza cae por
                  debajo del umbral.
                </p>
              </div>
              <input
                type="checkbox"
                checked={aiAutoRetry}
                onChange={(e) => setAiAutoRetry(e.target.checked)}
                className="rounded border-amethyst bg-surface-1 text-amethyst"
              />
            </label>

            <div className="flex justify-end">
              <button
                type="submit"
                className="h-9 px-4 rounded-lg gold-gradient text-on-gold text-[12px] font-semibold"
              >
                Guardar motor IA
              </button>
            </div>
          </form>
        </section>
      )}

      {/* Sub-panel: WhatsApp / QR & Rotación */}
      {panel === 'whatsapp' && (
        <section className="max-w-2xl rounded-xl border border-white/[0.08] bg-surface-1 p-6 flex flex-col gap-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-headline text-[17px] font-semibold text-text-1">
                Rotación y WhatsApp / QR propio
              </h2>
              <p className="text-[12px] text-text-2 mt-0.5">
                Configuración de Evolution API propia y regla de reparto de clics
                de landing.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('lines')}
              className="h-8 px-3 rounded-lg border border-gold/30 bg-gold/10 text-[12px] font-medium text-gold"
            >
              Ir a Líneas propias
            </button>
          </div>

          <form onSubmit={handleSaveWhatsApp} className="flex flex-col gap-4">
            <div>
              <label className="block text-[12px] font-medium text-text-2 mb-1">
                Endpoint Evolution API propio
              </label>
              <input
                type="url"
                value={evoUrl}
                onChange={(e) => setEvoUrl(e.target.value)}
                className="w-full h-9 px-3 rounded-lg border border-white/[0.08] bg-surface-2 font-mono text-[12px] text-text-1 focus:outline-none focus:border-gold"
              />
            </div>

            <div>
              <label className="block text-[12px] font-medium text-text-2 mb-1">
                Modo de rotación entre líneas activas
              </label>
              <select
                value={rotMode}
                onChange={(e) =>
                  setRotMode(e.target.value as CRMState['rotationMode'])
                }
                className="w-full h-9 px-2.5 rounded-lg border border-white/[0.08] bg-surface-2 text-[13px] text-text-1"
              >
                <option value="Equitativa (Round-Robin)">
                  Equitativa (Round-Robin)
                </option>
                <option value="Por calidad Meta">Por calidad Meta</option>
                <option value="Ponderada manual">Ponderada manual</option>
              </select>
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                className="h-9 px-4 rounded-lg gold-gradient text-on-gold text-[12px] font-semibold"
              >
                Guardar rotación
              </button>
            </div>
          </form>
        </section>
      )}

      {/* Sub-panel: Webhooks */}
      {panel === 'webhooks' && (
        <section className="max-w-2xl rounded-xl border border-white/[0.08] bg-surface-1 p-6 flex flex-col gap-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-headline text-[17px] font-semibold text-text-1">
                Webhooks salientes
              </h2>
              <p className="text-[12px] text-text-2 mt-0.5">
                Recibí un POST JSON firmado cada vez que un cajero confirma una
                carga.
              </p>
            </div>
            <button
              type="button"
              onClick={onTestWebhook}
              className="h-8 px-3 rounded-lg border border-white/[0.1] bg-surface-2 hover:bg-surface-3 text-[12px] font-medium text-text-1"
            >
              Probar Webhook
            </button>
          </div>

          <form onSubmit={handleSaveWebhook} className="flex flex-col gap-4">
            <div>
              <label className="block text-[12px] font-medium text-text-2 mb-1">
                URL destino
              </label>
              <input
                type="url"
                value={webhookUrl}
                onChange={(e) => setWebhookUrl(e.target.value)}
                className="w-full h-9 px-3 rounded-lg border border-white/[0.08] bg-surface-2 font-mono text-[12px] text-text-1 focus:outline-none focus:border-gold"
              />
            </div>

            <label className="rounded-lg border border-white/[0.06] bg-surface-2 p-3 flex items-center justify-between cursor-pointer">
              <span className="text-[13px] font-medium text-text-1">
                Habilitar disparo automático de webhooks
              </span>
              <input
                type="checkbox"
                checked={webhookEnabled}
                onChange={(e) => setWebhookEnabled(e.target.checked)}
                className="rounded border-white/20 bg-surface-1 text-gold"
              />
            </label>

            <div className="flex justify-end">
              <button
                type="submit"
                className="h-9 px-4 rounded-lg gold-gradient text-on-gold text-[12px] font-semibold"
              >
                Guardar webhook
              </button>
            </div>
          </form>
        </section>
      )}

      {/* Sub-panel: Moneda ARS / USD */}
      {panel === 'currency' && (
        <section className="max-w-xl rounded-xl border border-white/[0.08] bg-surface-1 p-6 flex flex-col gap-5">
          <div>
            <h2 className="font-headline text-[17px] font-semibold text-text-1">
              Moneda y cotización
            </h2>
            <p className="text-[12px] text-text-2 mt-0.5">
              Cambia la moneda en Bandeja, Comprobantes, Agenda y Rendimiento.
            </p>
          </div>

          <form onSubmit={handleSaveCurrency} className="flex flex-col gap-4">
            <div className="grid grid-cols-2 gap-3">
              {(['ARS', 'USD'] as const).map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setCurrency(c)}
                  className={`h-11 rounded-xl border font-headline text-[14px] font-semibold transition-all ${
                    currency === c
                      ? 'border-gold bg-gold/15 text-gold'
                      : 'border-white/[0.08] bg-surface-2 text-text-2'
                  }`}
                >
                  {c === 'ARS' ? 'Pesos Argentinos (ARS)' : 'Dólares (USD)'}
                </button>
              ))}
            </div>

            <div>
              <label className="block text-[12px] font-medium text-text-2 mb-1">
                Tipo de cambio de referencia (ARS por 1 USD)
              </label>
              <input
                type="number"
                min={100}
                value={usdRate}
                onChange={(e) => setUsdRate(e.target.value)}
                className="w-full h-9 px-3 rounded-lg border border-white/[0.08] bg-surface-2 text-[13px] font-semibold text-gold tabular-nums focus:outline-none focus:border-gold"
              />
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                className="h-9 px-4 rounded-lg gold-gradient text-on-gold text-[12px] font-semibold"
              >
                Aplicar moneda
              </button>
            </div>
          </form>
        </section>
      )}

      {/* Sub-panel: Plantillas rápidas */}
      {panel === 'templates' && (
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-7 rounded-xl border border-white/[0.06] bg-surface-1 divide-y divide-white/[0.05] overflow-hidden">
            {state.templates.map((tpl) => (
              <div
                key={tpl.id}
                className="p-4 flex items-start justify-between gap-4"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[12px] font-semibold text-gold">
                      {tpl.shortcut}
                    </span>
                    <span className="text-[13px] font-semibold text-text-1">
                      {tpl.name}
                    </span>
                    <span className="rounded bg-surface-2 px-2 py-0.5 text-[10px] text-text-2">
                      {tpl.category}
                    </span>
                  </div>
                  <p className="text-[12px] text-text-2 mt-1">{tpl.content}</p>
                </div>
                <button
                  type="button"
                  onClick={() => onDeleteTemplate(tpl.id)}
                  className="h-7 w-7 rounded-md hover:bg-ruby/15 text-text-3 hover:text-ruby flex items-center justify-center shrink-0"
                  title="Eliminar plantilla"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>

          <form
            onSubmit={handleCreateTemplate}
            className="lg:col-span-5 rounded-xl border border-white/[0.06] bg-surface-1 p-5 flex flex-col gap-3 h-fit"
          >
            <h3 className="font-headline text-[15px] font-semibold text-text-1">
              Nueva plantilla rápida
            </h3>
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block text-[11px] font-medium text-text-2 mb-1">
                  Nombre
                </label>
                <input
                  type="text"
                  required
                  value={tplName}
                  onChange={(e) => setTplName(e.target.value)}
                  placeholder="Ej: Alias secundario"
                  className="w-full h-8 px-2.5 rounded-lg border border-white/[0.08] bg-surface-2 text-[12px] text-text-1"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-text-2 mb-1">
                  Atajo
                </label>
                <input
                  type="text"
                  required
                  value={tplShortcut}
                  onChange={(e) => setTplShortcut(e.target.value)}
                  placeholder="/alias2"
                  className="w-full h-8 px-2.5 rounded-lg border border-white/[0.08] bg-surface-2 font-mono text-[12px] text-gold"
                />
              </div>
            </div>
            <div>
              <label className="block text-[11px] font-medium text-text-2 mb-1">
                Categoría
              </label>
              <select
                value={tplCategory}
                onChange={(e) =>
                  setTplCategory(e.target.value as WhatsAppTemplate['category'])
                }
                className="w-full h-8 px-2.5 rounded-lg border border-white/[0.08] bg-surface-2 text-[12px] text-text-1"
              >
                <option value="Cobranza">Cobranza</option>
                <option value="Bienvenida">Bienvenida</option>
                <option value="Seguimiento">Seguimiento</option>
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-medium text-text-2 mb-1">
                Mensaje
              </label>
              <textarea
                rows={3}
                required
                value={tplContent}
                onChange={(e) => setTplContent(e.target.value)}
                placeholder="Texto que se insertará en el chat..."
                className="w-full p-2.5 rounded-lg border border-white/[0.08] bg-surface-2 text-[12px] text-text-1 resize-none"
              />
            </div>
            <button
              type="submit"
              className="h-9 px-4 rounded-lg gold-gradient text-on-gold text-[12px] font-semibold inline-flex items-center justify-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" />
              Agregar plantilla
            </button>
          </form>
        </section>
      )}
    </main>
  );
}

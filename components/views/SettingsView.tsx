'use client';

import React, { useState } from 'react';
import { Trash2, Plus } from 'lucide-react';
import {
  AIModelId,
  NetworkConfig,
  WhatsAppTemplate,
} from '@/lib/types';

type SettingsTab = 'networks' | 'ai' | 'qr' | 'templates';

interface SettingsViewProps {
  initialTab?: SettingsTab;
  selectedAIModel: AIModelId;
  autoEscalateAI: boolean;
  networks: NetworkConfig[];
  templates: WhatsAppTemplate[];
  evolutionApiUrl: string;
  qrDemoEnabled: boolean;
  onSelectAIModel: (model: AIModelId) => void;
  onToggleAutoEscalate: () => void;
  onTestNetwork: (id: 'Red principal' | 'Z1') => void;
  onUpdateEvolutionConfig: (url: string, qrDemo: boolean) => void;
  onAddTemplate: (tpl: Omit<WhatsAppTemplate, 'id'>) => void;
  onDeleteTemplate: (id: string) => void;
}

const AI_MODELS: {
  id: AIModelId;
  name: string;
  accuracy: string;
  description: string;
  cost: string;
}[] = [
  {
    id: 'haiku-5.5',
    name: 'Haiku 5.5',
    accuracy: '91,4% precisión demo',
    description: 'El más rápido y económico para primera lectura.',
    cost: 'Costo: 1x base (demo)',
  },
  {
    id: 'sonnet-5.5',
    name: 'Sonnet 5.5',
    accuracy: '96,8% precisión demo',
    description: 'Mayor precisión en capturas borrosas o recortadas.',
    cost: 'Costo: ~18x vs Haiku',
  },
  {
    id: 'opus-5.5',
    name: 'Opus 5.5',
    accuracy: '98,9% precisión demo',
    description: 'Máxima precisión para casos complejos.',
    cost: 'Costo: ~45x vs Haiku',
  },
];

export default function SettingsView({
  initialTab = 'ai',
  selectedAIModel,
  autoEscalateAI,
  networks,
  templates,
  evolutionApiUrl,
  qrDemoEnabled,
  onSelectAIModel,
  onToggleAutoEscalate,
  onTestNetwork,
  onUpdateEvolutionConfig,
  onAddTemplate,
  onDeleteTemplate,
}: SettingsViewProps) {
  const [activeTab, setActiveTab] = useState<SettingsTab>(initialTab);
  const [evoUrl, setEvoUrl] = useState(evolutionApiUrl);
  const [qrDemo, setQrDemo] = useState(qrDemoEnabled);

  // Template creator state
  const [tplName, setTplName] = useState('');
  const [tplShortcut, setTplShortcut] = useState('/');
  const [tplCategory, setTplCategory] =
    useState<WhatsAppTemplate['category']>('Cobranza');
  const [tplContent, setTplContent] = useState('');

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

  const subNavItems: {
    id: SettingsTab;
    title: string;
    subtitle: string;
  }[] = [
    {
      id: 'networks',
      title: 'Redes y ScaleOS',
      subtitle: 'Aislamiento y webhook',
    },
    {
      id: 'ai',
      title: 'Lector IA',
      subtitle: 'Haiku · Sonnet · Opus 5.5',
    },
    {
      id: 'qr',
      title: 'WhatsApp / QR',
      subtitle: 'QR demo y Evolution API',
    },
    {
      id: 'templates',
      title: 'Plantillas',
      subtitle: 'Ventana 24 h y variables',
    },
  ];

  return (
    <main className="flex-1 min-w-0 p-6 flex flex-col gap-4">
      <header>
        <h1 className="font-headline text-[24px] leading-[32px] tracking-[-0.3px] font-semibold text-text-1">
          Configuración
        </h1>
        <p className="font-body text-[13px] text-text-2">
          Redes, lector de comprobantes por IA, vinculación QR y plantillas de
          WhatsApp.
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Subnavegación */}
        <aside className="lg:col-span-3 flex flex-col gap-1.5">
          {subNavItems.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`rounded-[10px] border p-3 text-left transition-colors ${
                  active
                    ? 'border-accent bg-surface-2'
                    : 'border-border-subtle bg-surface-1 hover:bg-surface-2/60'
                }`}
              >
                <p className="font-label text-[13px] font-medium text-text-1">
                  {item.title}
                </p>
                <p
                  className={`font-label text-[12px] font-medium ${
                    active ? 'text-accent-soft' : 'text-text-2'
                  }`}
                >
                  {item.subtitle}
                </p>
              </button>
            );
          })}
        </aside>

        {/* Contenido */}
        <section className="lg:col-span-9 flex flex-col gap-4">
          {activeTab === 'ai' && (
            <>
              <article className="rounded-[10px] border border-border-subtle bg-surface-1 p-4 flex flex-col gap-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="font-headline text-[16px] font-semibold text-text-1">
                      Lector de comprobantes con IA
                    </h2>
                    <p className="font-body text-[13px] text-text-2">
                      La IA nunca registra cargas: solo extrae monto, banco y
                      titular.
                    </p>
                  </div>
                  <span className="rounded-[6px] bg-surface-3 px-2 py-0.5 font-label text-[12px] font-medium text-text-2">
                    Estimaciones de demostración
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 items-stretch">
                  {AI_MODELS.map((model) => {
                    const selected = selectedAIModel === model.id;
                    return (
                      <button
                        key={model.id}
                        type="button"
                        onClick={() => onSelectAIModel(model.id)}
                        className={`rounded-[10px] border p-4 flex flex-col justify-between gap-2 text-left transition-colors ${
                          selected
                            ? 'border-accent bg-surface-2'
                            : 'border-border-subtle bg-surface-2 hover:border-border-strong'
                        }`}
                      >
                        <div>
                          <h3 className="font-headline text-[16px] font-semibold text-text-1">
                            {model.name}
                          </h3>
                          <p
                            className={`font-label text-[12px] font-medium truncate ${
                              selected ? 'text-accent-soft' : 'text-text-2'
                            }`}
                          >
                            {selected ? `Activo · ${model.accuracy}` : model.accuracy}
                          </p>
                          <p className="mt-2 font-body text-[13px] text-text-2">
                            {model.description}
                          </p>
                        </div>
                        <span className="font-label text-[12px] font-medium text-text-2">
                          {model.cost}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="rounded-[6px] border border-border-subtle bg-surface-2 p-3 flex items-center justify-between gap-4">
                  <div>
                    <p className="font-label text-[13px] font-medium text-text-1">
                      Reintentar con un modelo más preciso si la lectura es
                      dudosa
                    </p>
                    <p className="font-body text-[13px] text-text-2">
                      Escala automáticamente a Sonnet cuando la confianza es baja.
                    </p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={autoEscalateAI}
                    onClick={onToggleAutoEscalate}
                    className={`h-5 w-9 shrink-0 rounded-full p-0.5 flex transition-colors ${
                      autoEscalateAI
                        ? 'bg-accent justify-end'
                        : 'bg-surface-3 border border-border-strong justify-start'
                    }`}
                  >
                    <span className="h-4 w-4 rounded-full bg-on-accent" />
                  </button>
                </div>
              </article>

              <article className="rounded-[10px] border border-border-subtle bg-surface-1 p-4 flex flex-col gap-3">
                <h2 className="font-headline text-[16px] font-semibold text-text-1">
                  Redes y ScaleOS (Simulado)
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {networks.map((net) => {
                    const isConnected = net.scaleOSStatus === 'Conectado (demo)';
                    return (
                      <div
                        key={net.id}
                        className="rounded-[6px] border border-border-subtle bg-surface-2 p-3 flex items-center justify-between gap-3"
                      >
                        <div>
                          <p className="font-label text-[13px] font-medium text-text-1">
                            {net.name}
                          </p>
                          <p className="font-label text-[12px] text-text-2">
                            {net.activeLines}{' '}
                            {net.activeLines === 1
                              ? 'línea activa'
                              : 'líneas activas'}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => onTestNetwork(net.id)}
                          className={`rounded-[6px] border bg-surface-1 px-2.5 py-1 font-label text-[12px] font-medium transition-colors ${
                            isConnected
                              ? 'border-success text-success'
                              : 'border-warning text-warning hover:bg-surface-3'
                          }`}
                        >
                          {net.scaleOSStatus}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </article>
            </>
          )}

          {activeTab === 'networks' && (
            <article className="rounded-[10px] border border-border-subtle bg-surface-1 p-4 flex flex-col gap-4">
              <div>
                <h2 className="font-headline text-[16px] font-semibold text-text-1">
                  Aislamiento por red y webhooks ScaleOS
                </h2>
                <p className="font-body text-[13px] text-text-2">
                  Cada red opera con sus propias líneas, cajeros y eventos de
                  carga aislados.
                </p>
              </div>

              <div className="flex flex-col gap-3">
                {networks.map((net) => {
                  const isConnected = net.scaleOSStatus === 'Conectado (demo)';
                  return (
                    <div
                      key={net.id}
                      className="rounded-[8px] border border-border-subtle bg-surface-2 p-4 flex flex-col gap-3"
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <h3 className="font-headline text-[15px] font-semibold text-text-1">
                            {net.name}
                          </h3>
                          <p className="text-[12px] text-text-2">
                            {net.activeLines} líneas vinculadas · Aislamiento
                            activo
                          </p>
                        </div>
                        <span
                          className={`rounded-[6px] border bg-surface-1 px-2.5 py-0.5 text-[12px] font-medium ${
                            isConnected
                              ? 'border-success text-success'
                              : 'border-warning text-warning'
                          }`}
                        >
                          {net.scaleOSStatus}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          readOnly
                          value={net.webhookUrl}
                          className="flex-1 h-8 px-3 rounded-[6px] border border-border-strong bg-surface-1 font-mono text-[12px] text-text-2"
                        />
                        <button
                          type="button"
                          onClick={() => onTestNetwork(net.id)}
                          className="h-8 px-3 rounded-[6px] bg-accent hover:bg-accent/90 text-on-accent text-[12px] font-medium whitespace-nowrap"
                        >
                          Probar webhook
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </article>
          )}

          {activeTab === 'qr' && (
            <article className="rounded-[10px] border border-border-subtle bg-surface-1 p-4 flex flex-col gap-4">
              <div>
                <h2 className="font-headline text-[16px] font-semibold text-text-1">
                  WhatsApp / QR y Evolution API
                </h2>
                <p className="font-body text-[13px] text-text-2">
                  Configuración de instancia para vinculación directa por código
                  QR como respaldo de Meta Cloud API.
                </p>
              </div>

              <div className="flex flex-col gap-3">
                <div>
                  <label className="block text-[12px] font-medium text-text-2 mb-1">
                    Endpoint Evolution API v2
                  </label>
                  <input
                    type="url"
                    value={evoUrl}
                    onChange={(e) => setEvoUrl(e.target.value)}
                    className="w-full h-9 px-3 rounded-[6px] border border-border-strong bg-surface-2 font-mono text-[12px] text-text-1 focus:outline-none focus:border-accent"
                  />
                </div>

                <div className="rounded-[6px] border border-border-subtle bg-surface-2 p-3 flex items-center justify-between">
                  <div>
                    <p className="font-label text-[13px] font-medium text-text-1">
                      Habilitar vinculación rápida por QR (demo)
                    </p>
                    <p className="font-body text-[13px] text-text-2">
                      Permite emparejar líneas secundarias desde Líneas de
                      WhatsApp.
                    </p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={qrDemo}
                    onClick={() => setQrDemo((v) => !v)}
                    className={`h-5 w-9 rounded-full p-0.5 flex transition-colors ${
                      qrDemo
                        ? 'bg-accent justify-end'
                        : 'bg-surface-3 border border-border-strong justify-start'
                    }`}
                  >
                    <span className="h-4 w-4 rounded-full bg-on-accent" />
                  </button>
                </div>

                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => onUpdateEvolutionConfig(evoUrl, qrDemo)}
                    className="h-8 px-4 rounded-[6px] bg-accent hover:bg-accent/90 text-on-accent text-[13px] font-medium"
                  >
                    Guardar conexión
                  </button>
                </div>
              </div>
            </article>
          )}

          {activeTab === 'templates' && (
            <article className="rounded-[10px] border border-border-subtle bg-surface-1 p-4 flex flex-col gap-4">
              <div>
                <h2 className="font-headline text-[16px] font-semibold text-text-1">
                  Plantillas de WhatsApp (Atajo /)
                </h2>
                <p className="font-body text-[13px] text-text-2">
                  Disponibles al escribir “/” en la Bandeja de entrada.
                </p>
              </div>

              <div className="flex flex-col gap-2">
                {templates.map((tpl) => (
                  <div
                    key={tpl.id}
                    className="rounded-[8px] border border-border-subtle bg-surface-2 p-3 flex items-start justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[11px] text-accent-soft">
                          {tpl.shortcut}
                        </span>
                        <span className="font-label text-[13px] font-medium text-text-1">
                          {tpl.name}
                        </span>
                        <span className="text-[11px] text-text-3">
                          · {tpl.category}
                        </span>
                      </div>
                      <p className="text-[13px] text-text-2 mt-1">
                        {tpl.content}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onDeleteTemplate(tpl.id)}
                      className="text-text-3 hover:text-danger p-1"
                      aria-label={`Eliminar plantilla ${tpl.name}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>

              <form
                onSubmit={handleCreateTemplate}
                className="rounded-[8px] border border-border-strong bg-surface-2 p-3 flex flex-col gap-2.5"
              >
                <p className="text-[12px] font-medium text-text-1">
                  Nueva plantilla rápida
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <input
                    type="text"
                    required
                    value={tplName}
                    onChange={(e) => setTplName(e.target.value)}
                    placeholder="Nombre (ej: CBU nuevo)"
                    className="h-8 px-2.5 rounded-[6px] border border-border-strong bg-surface-1 text-[12px] text-text-1 focus:outline-none focus:border-accent"
                  />
                  <input
                    type="text"
                    required
                    value={tplShortcut}
                    onChange={(e) => setTplShortcut(e.target.value)}
                    placeholder="/atajo"
                    className="h-8 px-2.5 rounded-[6px] border border-border-strong bg-surface-1 font-mono text-[12px] text-text-1 focus:outline-none focus:border-accent"
                  />
                  <select
                    value={tplCategory}
                    onChange={(e) =>
                      setTplCategory(
                        e.target.value as WhatsAppTemplate['category']
                      )
                    }
                    className="h-8 px-2.5 rounded-[6px] border border-border-strong bg-surface-1 text-[12px] text-text-1"
                  >
                    <option value="Cobranza">Cobranza</option>
                    <option value="Bienvenida">Bienvenida</option>
                    <option value="Seguimiento">Seguimiento</option>
                  </select>
                </div>
                <textarea
                  rows={2}
                  required
                  value={tplContent}
                  onChange={(e) => setTplContent(e.target.value)}
                  placeholder="Mensaje de la plantilla..."
                  className="w-full p-2.5 rounded-[6px] border border-border-strong bg-surface-1 text-[13px] text-text-1 focus:outline-none focus:border-accent"
                />
                <div className="flex justify-end">
                  <button
                    type="submit"
                    className="h-8 px-3 rounded-[6px] bg-accent text-on-accent text-[12px] font-medium inline-flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Agregar plantilla</span>
                  </button>
                </div>
              </form>
            </article>
          )}
        </section>
      </div>
    </main>
  );
}

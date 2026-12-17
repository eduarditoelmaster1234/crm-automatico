export type NavSection =
  | 'inbox'
  | 'receipts'
  | 'agenda'
  | 'performance'
  | 'lines'
  | 'agents'
  | 'plans'
  | 'settings'
  | 'profile';

export type NetworkFilter = 'all' | 'Red Principal' | 'Red Norte';

export type RoleView = 'Dueño' | 'Superagente' | 'Cajero';

export type ChatStatus = 'En atención' | 'Nuevo' | 'Pendiente' | 'Resuelto';

export type CommercialStatus = 'Lead' | 'Venta';

export type AdSource = 'IG Reels' | 'FB Ads' | 'Directo';

export interface UserProfile {
  name: string;
  email: string;
  emailConfirmed: boolean;
  whatsapp: string;
}

export interface MessageReceiptEmbed {
  receiptId: string;
  amountLabel: string;
  amount: number;
  statusLabel: string;
  bank: string;
  operationId: string;
  aiConfidence: number;
}

export interface ChatMessage {
  id: string;
  sender: 'client' | 'agent';
  text: string;
  timestamp: string;
  readStatus?: 'Enviado' | 'Entregado' | 'Leído';
  receiptEmbed?: MessageReceiptEmbed;
}

export interface ClientNote {
  id: string;
  author: string;
  relativeTime: string;
  text: string;
}

export interface ChatItem {
  id: string;
  clientName: string;
  initials: string;
  handle: string;
  phone: string;
  network: 'Red Principal' | 'Red Norte';
  lineName: string;
  assignedAgent: string;
  status: ChatStatus;
  commercialStatus: CommercialStatus;
  unreadCount: number;
  unanswered: boolean;
  adSource: AdSource;
  campaignName: string;
  fbclid: string;
  trackingCode: string;
  tags: string[];
  lastMessage: string;
  lastTime: string;
  totalLoaded: number;
  chargesCount: number;
  averageCharge: number;
  lastChargeDate: string;
  notes: ClientNote[];
  messages: ChatMessage[];
}

export type ReceiptTabStatus = 'pending' | 'invalid' | 'approved';

export type MetaCapiStatus = 'Enviado ✓' | 'En espera' | 'Omitido';

export interface ReceiptWarning {
  label: string;
  tone: 'ruby' | 'amber';
}

export interface ReceiptItem {
  id: string;
  operationId: string;
  clientName: string;
  chatId?: string;
  summaryAI: string;
  agentName: string;
  network: 'Red Principal' | 'Red Norte';
  lineName: string;
  amount: number | null;
  amountDisplay: string;
  bank: string;
  holderName: string;
  destinationAlias: string;
  extractedDate: string;
  confidence: number;
  warnings: ReceiptWarning[];
  waitLabel: string;
  waitUrgent?: boolean;
  status: ReceiptTabStatus;
  metaCapiStatus: MetaCapiStatus;
  metaEventId?: string;
  rejectionReason?: string;
  approvedBy?: string;
  approvedAt?: string;
}

export type TrackingEventType = 'click' | 'chat' | 'sale';

export interface TrackingEvent {
  id: string;
  type: TrackingEventType;
  code: string;
  source: 'ig' | 'fb' | 'direct';
  campaignName: string;
  title: string;
  subtitle: string;
  phone?: string;
  clientName?: string;
  amount?: number;
  metaCapiSent: boolean;
  metaEventName?: 'Lead' | 'Purchase' | 'Contact';
  fbclid: string;
  network: 'Red Principal' | 'Red Norte';
  lineName: string;
  dateGroup: string;
  timestamp: string;
  chatId?: string;
  receiptId?: string;
}

export type LineStatus = 'Activa' | 'Pausada' | 'Con problemas';
export type LineQuality = 'Alta' | 'Media' | 'Baja';
export type LineProvider = 'Evolution API / QR propio' | 'Meta Cloud API';

export interface WhatsAppLine {
  id: string;
  name: string;
  phone: string;
  network: 'Red Principal' | 'Red Norte';
  provider: LineProvider;
  status: LineStatus;
  quality: LineQuality;
  dailySent: number;
  dailyLimit: number | null;
  waNameStatus: 'Aprobado' | 'En revisión';
  chatsCount: number;
  lastSyncDate: string;
  expiresAt: string;
  daysRemaining: number;
  trafficWeight: number;
  issueMessage?: string;
  issueType?: 'qr_disconnected' | 'meta_offline';
  archived: boolean;
}

export interface AgentItem {
  id: string;
  name: string;
  handle: string;
  email: string;
  network: 'Red Principal' | 'Red Norte';
  role: RoleView;
  visibleLines: 'Todas' | string[];
  active: boolean;
  isCurrentUser?: boolean;
  closedSalesToday: number;
  loadedToday: number;
}

export type ActivityCategory =
  | 'charge'
  | 'reject'
  | 'meta_capi'
  | 'line_error'
  | 'system';

export interface ActivityEvent {
  id: string;
  dateGroup: string;
  timestamp: string;
  actor: string;
  category: ActivityCategory;
  description: string;
  tone?: 'normal' | 'ruby' | 'amethyst' | 'emerald';
  targetSection?: NavSection;
  targetId?: string;
}

export interface DayLedgerEntry {
  id: string;
  date: string;
  type: 'compra' | 'consumo' | 'envio';
  description: string;
  deltaDays: number;
  amountUSD?: number;
}

export interface WhatsAppTemplate {
  id: string;
  name: string;
  shortcut: string;
  category: 'Cobranza' | 'Bienvenida' | 'Seguimiento';
  content: string;
  window24h: boolean;
}

export type AIModelId = 'fast-ocr' | 'precision-vision' | 'audit-pro';

export interface CRMState {
  userProfile: UserProfile;
  chats: ChatItem[];
  receipts: ReceiptItem[];
  trackingEvents: TrackingEvent[];
  lines: WhatsAppLine[];
  agents: AgentItem[];
  activities: ActivityEvent[];
  templates: WhatsAppTemplate[];
  availableDays: number;
  dayLedger: DayLedgerEntry[];
  // Settings
  metaPixelId: string;
  metaAccessToken: string;
  metaTestEventCode: string;
  metaAutoCapi: boolean;
  selectedAIModel: AIModelId;
  aiConfidenceThreshold: number;
  aiAutoRetry: boolean;
  evolutionApiUrl: string;
  rotationMode: 'Equitativa (Round-Robin)' | 'Por calidad Meta' | 'Ponderada manual';
  outboundWebhookUrl: string;
  outboundWebhookEnabled: boolean;
  currency: 'ARS' | 'USD';
  usdRate: number;
}

export type PerformancePeriod = 'Hoy' | '7 días' | '30 días' | 'Este mes';

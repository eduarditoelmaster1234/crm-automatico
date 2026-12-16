export type NavSection =
  | 'inbox'
  | 'receipts'
  | 'performance'
  | 'lines'
  | 'agents'
  | 'settings';

export type NetworkFilter = 'all' | 'Red principal' | 'Z1';

export type RoleView = 'Dueño' | 'Superagente' | 'Agente / Cajero';

export type AgentAvailability = 'Disponible' | 'Ocupado' | 'Desconectado';

export type ChatStatus = 'En atención' | 'Nuevo' | 'Pendiente' | 'Resuelto';

export interface MessageReceiptEmbed {
  receiptId: string;
  amountLabel: string;
  amount: number;
  statusLabel: string;
  bank: string;
  operationId: string;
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
  network: 'Red principal' | 'Z1';
  lineName: string;
  assignedAgent: string;
  status: ChatStatus;
  unreadCount: number;
  unanswered: boolean;
  hasCharge: boolean;
  isVip: boolean;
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

export type ReceiptWarningTone = 'danger' | 'warning';

export interface ReceiptWarning {
  label: string;
  tone: ReceiptWarningTone;
}

export interface ReceiptItem {
  id: string;
  operationId: string;
  clientName: string;
  chatId?: string;
  summaryAI: string;
  agentName: string;
  network: 'Red principal' | 'Z1';
  lineName: string;
  amount: number | null;
  amountDisplay: string;
  bank: string;
  holderName: string;
  extractedDate: string;
  confidence: number;
  warnings: ReceiptWarning[];
  waitLabel: string;
  waitUrgent?: boolean;
  status: ReceiptTabStatus;
  rejectionReason?: string;
  approvedBy?: string;
  approvedAt?: string;
}

export type LineStatus = 'Funcionando' | 'Con problemas';
export type LineQuality = 'Alta' | 'Media' | 'Baja';
export type LineNameStatus = 'Aprobado' | 'En revisión' | 'Rechazado';

export interface WhatsAppLine {
  id: string;
  name: string;
  phone: string;
  network: 'Red principal' | 'Z1';
  provider: 'Zernio' | 'Meta' | 'Evolution';
  status: LineStatus;
  quality: LineQuality;
  dailySent: number;
  dailyLimit: number | null;
  waNameStatus: LineNameStatus;
  chatsCount: number;
  lastSyncDate: string;
  issueMessage?: string;
  issueType?: 'zernio_missing' | 'meta_offline';
  archived: boolean;
}

export interface AgentItem {
  id: string;
  name: string;
  handle: string;
  email: string;
  network: 'Red principal' | 'Z1';
  role: RoleView;
  visibleLines: 'Todas' | string[];
  active: boolean;
  isCurrentUser?: boolean;
}

export interface ActivityEvent {
  id: string;
  dateGroup: string;
  actor: string;
  description: string;
  tone?: 'normal' | 'danger';
  targetSection?: NavSection;
  targetId?: string;
}

export type AIModelId = 'haiku-5.5' | 'sonnet-5.5' | 'opus-5.5';

export interface WhatsAppTemplate {
  id: string;
  name: string;
  shortcut: string;
  category: 'Cobranza' | 'Bienvenida' | 'Seguimiento';
  content: string;
  window24h: boolean;
}

export interface NetworkConfig {
  id: 'Red principal' | 'Z1';
  name: 'Red principal' | 'Z1';
  activeLines: number;
  scaleOSStatus: 'Conectado (demo)' | 'Sin cargar';
  webhookUrl: string;
  isolated: boolean;
}

export interface CRMState {
  chats: ChatItem[];
  receipts: ReceiptItem[];
  lines: WhatsAppLine[];
  agents: AgentItem[];
  activities: ActivityEvent[];
  templates: WhatsAppTemplate[];
  networks: NetworkConfig[];
  selectedAIModel: AIModelId;
  autoEscalateAI: boolean;
  evolutionApiUrl: string;
  qrDemoEnabled: boolean;
  webhookVerifiedAt: string | null;
}

export type PerformancePeriod = 'Hoy' | '7 días' | '30 días' | 'Este mes';

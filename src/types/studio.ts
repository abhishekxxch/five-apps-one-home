import type { ModuleKey } from '../components/ui/StatusTag';

export type WaitingOn = 'us' | 'client' | 'none';

export type RoleId = 'full' | 'editor';

export interface RoleDefinition {
  id: RoleId;
  label: string;
  shortLabel: string;
  personName: string;
  personInitials: string;
  personTitle: string;
  description: string;
  modules: ReadonlyArray<ModuleKey>;
}

export interface ClientMessage {
  senderName: string;
  senderRole: string;
  channel: 'Slack' | 'Email' | 'Call note';
  channelDetail: string;
  timestamp: string;
  relativeTime: string;
  body: string;
  replyActionLabel: string;
}

export interface ClientRecord {
  id: string;
  name: string;
  industry: string;
  retainerMonthly: number;
  health: 'attention' | 'healthy' | 'onboarding';
  healthLabel: string;
  accountOwner: string;
  primaryContact: {
    name: string;
    role: string;
    email: string;
    phone: string;
    initials: string;
  };
  secondaryContact?: {
    name: string;
    role: string;
    email: string;
  };
  nextCall?: {
    title: string;
    whenLabel: string;
    countdownLabel: string;
    minutesAway: number;
    attendees: string[];
    meetLabel: string;
  };
  lastMessage: ClientMessage;
  summaryNote: string;
  talkingPoints: string[];
}

export interface ProjectItem {
  id: string;
  clientId: string;
  title: string;
  projectName: string;
  stage: 'In progress' | 'Review' | 'Blocked' | 'Complete';
  waitingOn: WaitingOn;
  waitingReason: string;
  owner: string;
  dueLabel: string;
  priority: 'high' | 'normal';
  completed?: boolean;
}

export interface InvoiceItem {
  id: string;
  code: string;
  clientId: string;
  description: string;
  amount: number;
  status: 'Overdue' | 'Due soon' | 'Pending send' | 'Paid';
  waitingOn: WaitingOn;
  waitingReason: string;
  dueLabel: string;
  owner: string;
}

export interface HiringItem {
  id: string;
  clientId: string;
  roleTitle: string;
  candidateName: string;
  stage: 'Client review' | 'Technical check' | 'Offer draft' | 'Placed';
  waitingOn: WaitingOn;
  waitingReason: string;
  dueLabel: string;
  owner: string;
  targetStart: string;
}

export interface SalesItem {
  id: string;
  clientId: string;
  opportunityName: string;
  valueLabel: string;
  valueAnnual: number;
  stage: 'Redline' | 'Proposal sent' | 'Discovery' | 'Signed';
  waitingOn: WaitingOn;
  waitingReason: string;
  dueLabel: string;
  owner: string;
  nextStep: string;
}

export interface UnifiedAttentionItem {
  id: string;
  module: ModuleKey;
  clientId: string;
  clientName: string;
  title: string;
  context: string;
  waitingOn: WaitingOn;
  waitingReason: string;
  owner: string;
  dueLabel: string;
  meta?: string;
  urgent?: boolean;
}

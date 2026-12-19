import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import {
  INITIAL_CLIENTS,
  INITIAL_HIRING,
  INITIAL_INVOICES,
  INITIAL_PROJECTS,
  INITIAL_SALES,
  ROLES,
} from '../data/studioData';
import type { ModuleKey } from '../components/ui/StatusTag';
import type {
  ClientRecord,
  HiringItem,
  InvoiceItem,
  ProjectItem,
  RoleDefinition,
  RoleId,
  SalesItem,
  UnifiedAttentionItem,
  WaitingOn,
} from '../types/studio';

interface Notice {
  id: number;
  tone: 'success' | 'info' | 'warning' | 'waiting-client';
  message: string;
}

interface WorkspaceContextValue {
  roleId: RoleId;
  role: RoleDefinition;
  setRoleId: (role: RoleId) => void;
  canAccess: (module: ModuleKey) => boolean;

  clients: ClientRecord[];
  projects: ProjectItem[];
  invoices: InvoiceItem[];
  hiring: HiringItem[];
  sales: SalesItem[];

  attentionItems: UnifiedAttentionItem[];
  waitingCounts: {
    us: number;
    client: number;
    byModule: Record<ModuleKey, number>;
  };

  clientNotes: Record<string, string[]>;
  addClientNote: (clientId: string, note: string) => void;

  toggleItemWaiting: (item: Pick<UnifiedAttentionItem, 'id' | 'module' | 'title'>, next: WaitingOn) => void;
  sendNudge: (clientName: string, itemTitle: string) => void;

  notice: Notice | null;
  dismissNotice: () => void;
  pushNotice: (tone: Notice['tone'], message: string) => void;

  getClientById: (id: string) => ClientRecord | undefined;
}

const WorkspaceContext = createContext<WorkspaceContextValue | null>(null);

const NOTES_STORAGE_KEY = 'commons-call-notes-v1';

function loadNotes(): Record<string, string[]> {
  try {
    const raw = localStorage.getItem(NOTES_STORAGE_KEY);
    if (!raw) {
      return {
        harborline: [
          'Ben prefers exported review frames in ProRes 422 LT alongside the Frame.io link.',
        ],
      };
    }
    return JSON.parse(raw) as Record<string, string[]>;
  } catch {
    return {};
  }
}

export function WorkspaceProvider({ children }: { children: ReactNode }) {
  const [roleId, setRoleIdState] = useState<RoleId>('full');
  const [clients] = useState<ClientRecord[]>(INITIAL_CLIENTS);
  const [projects, setProjects] = useState<ProjectItem[]>(INITIAL_PROJECTS);
  const [invoices, setInvoices] = useState<InvoiceItem[]>(INITIAL_INVOICES);
  const [hiring, setHiring] = useState<HiringItem[]>(INITIAL_HIRING);
  const [sales, setSales] = useState<SalesItem[]>(INITIAL_SALES);
  const [clientNotes, setClientNotes] = useState<Record<string, string[]>>(loadNotes);
  const [notice, setNotice] = useState<Notice | null>(null);

  const role = ROLES[roleId];

  const pushNotice = useCallback((tone: Notice['tone'], message: string) => {
    setNotice({ id: Date.now(), tone, message });
  }, []);

  const dismissNotice = useCallback(() => setNotice(null), []);

  const setRoleId = useCallback(
    (next: RoleId) => {
      setRoleIdState(next);
      if (next === 'editor') {
        pushNotice('info', 'Switched to Editor view — showing only Projects and Clients.');
      } else {
        pushNotice('info', 'Switched to Full workspace — showing all five apps.');
      }
    },
    [pushNotice]
  );

  const canAccess = useCallback(
    (module: ModuleKey) => role.modules.includes(module),
    [role.modules]
  );

  const getClientById = useCallback(
    (id: string) => clients.find((c) => c.id === id),
    [clients]
  );

  const addClientNote = useCallback(
    (clientId: string, note: string) => {
      const trimmed = note.trim();
      if (!trimmed) return;
      setClientNotes((prev) => {
        const next = {
          ...prev,
          [clientId]: [trimmed, ...(prev[clientId] ?? [])],
        };
        try {
          localStorage.setItem(NOTES_STORAGE_KEY, JSON.stringify(next));
        } catch {
          // ignore storage errors
        }
        return next;
      });
      pushNotice('success', 'Call note saved locally.');
    },
    [pushNotice]
  );

  const toggleItemWaiting = useCallback(
    (item: Pick<UnifiedAttentionItem, 'id' | 'module' | 'title'>, next: WaitingOn) => {
      if (item.module === 'projects') {
        setProjects((prev) =>
          prev.map((p) =>
            p.id === item.id
              ? {
                  ...p,
                  waitingOn: next,
                  stage: next === 'none' ? 'Complete' : next === 'client' ? 'Review' : 'In progress',
                  completed: next === 'none',
                  waitingReason:
                    next === 'none'
                      ? 'Marked done just now'
                      : next === 'client'
                      ? 'Sent to client — awaiting review'
                      : 'Reopened for studio action',
                }
              : p
          )
        );
      } else if (item.module === 'finance') {
        setInvoices((prev) =>
          prev.map((inv) =>
            inv.id === item.id
              ? {
                  ...inv,
                  waitingOn: next,
                  status: next === 'none' ? 'Paid' : next === 'client' ? 'Due soon' : 'Pending send',
                  waitingReason:
                    next === 'none'
                      ? 'Marked settled just now'
                      : next === 'client'
                      ? 'Sent to client AP — awaiting payment'
                      : 'Needs update from our side',
                }
              : inv
          )
        );
      } else if (item.module === 'hiring') {
        setHiring((prev) =>
          prev.map((h) =>
            h.id === item.id
              ? {
                  ...h,
                  waitingOn: next,
                  stage: next === 'none' ? 'Placed' : next === 'client' ? 'Client review' : 'Technical check',
                  waitingReason:
                    next === 'none'
                      ? 'Completed just now'
                      : next === 'client'
                      ? 'Sent to client for review'
                      : 'Back on our hiring queue',
                }
              : h
          )
        );
      } else if (item.module === 'sales') {
        setSales((prev) =>
          prev.map((s) =>
            s.id === item.id
              ? {
                  ...s,
                  waitingOn: next,
                  stage: next === 'none' ? 'Signed' : next === 'client' ? 'Proposal sent' : 'Redline',
                  waitingReason:
                    next === 'none'
                      ? 'Closed just now'
                      : next === 'client'
                      ? 'Proposal sent — awaiting client sign-off'
                      : 'Draft needs our response',
                }
              : s
          )
        );
      }

      if (next === 'none') {
        pushNotice('success', `Marked done: ${item.title}`);
      } else if (next === 'client') {
        pushNotice('waiting-client', `Handed off to client: ${item.title}`);
      } else {
        pushNotice('info', `Moved back to our queue: ${item.title}`);
      }
    },
    [pushNotice]
  );

  const sendNudge = useCallback(
    (clientName: string, itemTitle: string) => {
      pushNotice('waiting-client', `Follow-up reminder queued for ${clientName}: “${itemTitle}”.`);
    },
    [pushNotice]
  );

  const clientMap = useMemo(() => new Map(clients.map((c) => [c.id, c])), [clients]);

  const attentionItems = useMemo<UnifiedAttentionItem[]>(() => {
    const items: UnifiedAttentionItem[] = [];

    if (canAccess('projects')) {
      for (const p of projects) {
        if (p.waitingOn === 'none') continue;
        items.push({
          id: p.id,
          module: 'projects',
          clientId: p.clientId,
          clientName: clientMap.get(p.clientId)?.name ?? p.clientId,
          title: p.title,
          context: p.projectName,
          waitingOn: p.waitingOn,
          waitingReason: p.waitingReason,
          owner: p.owner,
          dueLabel: p.dueLabel,
          meta: p.stage,
          urgent: p.priority === 'high' || p.dueLabel.includes('Overdue') || p.dueLabel.includes('Today'),
        });
      }
    }

    if (canAccess('finance')) {
      for (const inv of invoices) {
        if (inv.waitingOn === 'none') continue;
        items.push({
          id: inv.id,
          module: 'finance',
          clientId: inv.clientId,
          clientName: clientMap.get(inv.clientId)?.name ?? inv.clientId,
          title: `${inv.code} · ${inv.description}`,
          context: inv.status,
          waitingOn: inv.waitingOn,
          waitingReason: inv.waitingReason,
          owner: inv.owner,
          dueLabel: inv.dueLabel,
          meta: `$${inv.amount.toLocaleString()}`,
          urgent: inv.status === 'Overdue' || inv.dueLabel.includes('Dec 20') || inv.dueLabel.includes('Dec 21'),
        });
      }
    }

    if (canAccess('hiring')) {
      for (const h of hiring) {
        if (h.waitingOn === 'none') continue;
        items.push({
          id: h.id,
          module: 'hiring',
          clientId: h.clientId,
          clientName: clientMap.get(h.clientId)?.name ?? h.clientId,
          title: `${h.candidateName} — ${h.roleTitle}`,
          context: h.stage,
          waitingOn: h.waitingOn,
          waitingReason: h.waitingReason,
          owner: h.owner,
          dueLabel: h.dueLabel,
          meta: `Target ${h.targetStart.replace(', 2027', '')}`,
          urgent: h.dueLabel.includes('Today'),
        });
      }
    }

    if (canAccess('sales')) {
      for (const s of sales) {
        if (s.waitingOn === 'none') continue;
        items.push({
          id: s.id,
          module: 'sales',
          clientId: s.clientId,
          clientName: clientMap.get(s.clientId)?.name ?? s.clientId,
          title: s.opportunityName,
          context: s.stage,
          waitingOn: s.waitingOn,
          waitingReason: s.waitingReason,
          owner: s.owner,
          dueLabel: s.dueLabel,
          meta: s.valueLabel,
          urgent: s.dueLabel.includes('Today'),
        });
      }
    }

    return items.sort((a, b) => {
      if (Boolean(a.urgent) !== Boolean(b.urgent)) return a.urgent ? -1 : 1;
      if (a.waitingOn !== b.waitingOn) return a.waitingOn === 'us' ? -1 : 1;
      return a.clientName.localeCompare(b.clientName);
    });
  }, [canAccess, clientMap, hiring, invoices, projects, sales]);

  const waitingCounts = useMemo(() => {
    const byModule: Record<ModuleKey, number> = {
      projects: projects.filter((p) => p.waitingOn === 'us').length,
      clients: clients.filter((c) => c.health === 'attention').length,
      finance: invoices.filter((i) => i.waitingOn === 'us').length,
      hiring: hiring.filter((h) => h.waitingOn === 'us').length,
      sales: sales.filter((s) => s.waitingOn === 'us').length,
    };

    const us = attentionItems.filter((i) => i.waitingOn === 'us').length;
    const client = attentionItems.filter((i) => i.waitingOn === 'client').length;

    return { us, client, byModule };
  }, [attentionItems, clients, hiring, invoices, projects, sales]);

  const value = useMemo<WorkspaceContextValue>(
    () => ({
      roleId,
      role,
      setRoleId,
      canAccess,
      clients,
      projects,
      invoices,
      hiring,
      sales,
      attentionItems,
      waitingCounts,
      clientNotes,
      addClientNote,
      toggleItemWaiting,
      sendNudge,
      notice,
      dismissNotice,
      pushNotice,
      getClientById,
    }),
    [
      roleId,
      role,
      setRoleId,
      canAccess,
      clients,
      projects,
      invoices,
      hiring,
      sales,
      attentionItems,
      waitingCounts,
      clientNotes,
      addClientNote,
      toggleItemWaiting,
      sendNudge,
      notice,
      dismissNotice,
      pushNotice,
      getClientById,
    ]
  );

  return <WorkspaceContext.Provider value={value}>{children}</WorkspaceContext.Provider>;
}

export function useWorkspace() {
  const ctx = useContext(WorkspaceContext);
  if (!ctx) throw new Error('useWorkspace must be used inside WorkspaceProvider');
  return ctx;
}

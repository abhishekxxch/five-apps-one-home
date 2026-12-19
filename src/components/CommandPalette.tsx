import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Search,
  Home,
  PhoneCall,
  Palette,
  FolderKanban,
  Users,
  Receipt,
  UserPlus,
  TrendingUp,
  ArrowRight,
  X,
} from 'lucide-react';
import { useWorkspace } from '../context/WorkspaceContext';
import type { Route } from '../lib/router';
import { StatusTag, WaitingTag } from './ui';

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  onNavigate: (route: Route) => void;
}

interface SearchEntry {
  id: string;
  label: string;
  detail: string;
  group: string;
  icon: React.ReactNode;
  route: Route;
  badge?: React.ReactNode;
}

export function CommandPalette({ open, onClose, onNavigate }: CommandPaletteProps) {
  const { canAccess, clients, attentionItems, role } = useWorkspace();
  const [query, setQuery] = useState('');
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      setQuery('');
      dialog.showModal();
      setTimeout(() => inputRef.current?.focus(), 10);
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  const entries = useMemo<SearchEntry[]>(() => {
    const list: SearchEntry[] = [
      {
        id: 'nav-home',
        label: 'Home',
        detail: `Today’s attention across ${role.modules.length} apps`,
        group: 'Jump to',
        icon: <Home className="h-4 w-4 text-ink-secondary" aria-hidden="true" />,
        route: { name: 'home' },
      },
      {
        id: 'nav-call',
        label: 'Harborline Media — Call brief',
        detail: 'Q1 Launch Sync · In 10 min',
        group: 'Jump to',
        icon: <PhoneCall className="h-4 w-4 text-accent" aria-hidden="true" />,
        route: { name: 'client-call', clientId: 'harborline' },
        badge: <StatusTag tone="waiting-us" label="In 10m" showDot />,
      },
      {
        id: 'nav-ds',
        label: 'Design System',
        detail: 'Colors, type scale, spacing, 8 core components',
        group: 'Jump to',
        icon: <Palette className="h-4 w-4 text-ink-secondary" aria-hidden="true" />,
        route: { name: 'design-system' },
      },
    ];

    const modules: Array<{ key: 'projects' | 'clients' | 'finance' | 'hiring' | 'sales'; label: string; desc: string; icon: React.ReactNode }> = [
      { key: 'projects', label: 'Projects', desc: 'Active deliverables and blockers', icon: <FolderKanban className="h-4 w-4 text-ink-secondary" aria-hidden="true" /> },
      { key: 'clients', label: 'Clients', desc: 'Accounts, last messages, call briefs', icon: <Users className="h-4 w-4 text-ink-secondary" aria-hidden="true" /> },
      { key: 'finance', label: 'Finance', desc: 'Invoices, POs, and overdue balances', icon: <Receipt className="h-4 w-4 text-ink-secondary" aria-hidden="true" /> },
      { key: 'hiring', label: 'Hiring', desc: 'Embedded roles and candidate feedback', icon: <UserPlus className="h-4 w-4 text-ink-secondary" aria-hidden="true" /> },
      { key: 'sales', label: 'Sales', desc: 'Renewals, proposals, and redlines', icon: <TrendingUp className="h-4 w-4 text-ink-secondary" aria-hidden="true" /> },
    ];

    for (const m of modules) {
      if (!canAccess(m.key)) continue;
      list.push({
        id: `mod-${m.key}`,
        label: m.label,
        detail: m.desc,
        group: 'Apps',
        icon: m.icon,
        route: { name: m.key },
      });
    }

    for (const c of clients) {
      list.push({
        id: `client-${c.id}`,
        label: c.name,
        detail: `${c.primaryContact.name} · ${c.lastMessage.channel}: “${c.lastMessage.body.slice(0, 56)}…”`,
        group: 'Client call briefs',
        icon: <Users className="h-4 w-4 text-ink-secondary" aria-hidden="true" />,
        route: { name: 'client-call', clientId: c.id },
      });
    }

    for (const item of attentionItems.slice(0, 12)) {
      list.push({
        id: `item-${item.id}`,
        label: item.title,
        detail: `${item.clientName} · ${item.module} · ${item.dueLabel}`,
        group: 'Open items',
        icon: <ArrowRight className="h-3.5 w-3.5 text-ink-muted" aria-hidden="true" />,
        route: { name: 'client-call', clientId: item.clientId },
        badge: <WaitingTag waitingOn={item.waitingOn} />,
      });
    }

    return list;
  }, [attentionItems, canAccess, clients, role.modules.length]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return entries;
    return entries.filter(
      (e) =>
        e.label.toLowerCase().includes(q) ||
        e.detail.toLowerCase().includes(q) ||
        e.group.toLowerCase().includes(q)
    );
  }, [entries, query]);

  const grouped = useMemo(() => {
    const map = new Map<string, SearchEntry[]>();
    for (const item of filtered) {
      const group = map.get(item.group) ?? [];
      group.push(item);
      map.set(item.group, group);
    }
    return Array.from(map.entries());
  }, [filtered]);

  function select(route: Route) {
    onNavigate(route);
    onClose();
  }

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose();
      }}
      aria-label="Quick search across workspace"
      className="m-auto mt-[10vh] w-[calc(100%-2rem)] max-w-[560px] rounded-[var(--radius-lg)] border border-border-strong bg-surface p-0 text-ink shadow-[var(--shadow-popover)]"
    >
      <div className="flex items-center gap-2.5 border-b border-border px-3.5 py-3">
        <Search className="h-4 w-4 text-ink-muted shrink-0" aria-hidden="true" />
        <input
          ref={inputRef}
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={`Search ${role.label.toLowerCase()} (clients, projects, invoices…)`}
          aria-label="Search workspace"
          className="w-full bg-transparent text-[14px] text-ink placeholder:text-ink-muted focus:outline-none"
        />
        <button
          type="button"
          onClick={onClose}
          aria-label="Close search"
          className="rounded-[var(--radius-xs)] p-1 text-ink-muted hover:bg-hover hover:text-ink"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      <div className="max-h-[380px] overflow-y-auto p-2">
        {grouped.length === 0 ? (
          <div className="px-4 py-10 text-center">
            <p className="text-[14px] font-medium text-ink">No matching results</p>
            <p className="mt-1 text-[13px] text-ink-secondary">
              Try a client name like Harborline, or switch roles to search hidden apps.
            </p>
          </div>
        ) : (
          grouped.map(([groupName, items]) => (
            <div key={groupName} className="mb-2 last:mb-0">
              <p className="px-2.5 py-1.5 text-[11px] font-medium text-ink-muted">
                {groupName}
              </p>
              <ul role="list" className="space-y-0.5">
                {items.map((item) => (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => select(item.route)}
                      className="flex w-full items-center gap-3 rounded-[var(--radius-sm)] px-2.5 py-2 text-left transition-colors hover:bg-subtle focus-visible:bg-subtle focus-visible:outline-none"
                    >
                      <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-[var(--radius-xs)] border border-border bg-surface">
                        {item.icon}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[13.5px] font-medium text-ink">
                          {item.label}
                        </p>
                        <p className="truncate text-[12px] text-ink-secondary">{item.detail}</p>
                      </div>
                      {item.badge}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ))
        )}
      </div>

      <div className="flex items-center justify-between border-t border-border bg-subtle/50 px-3.5 py-2 text-[11.5px] text-ink-muted">
        <span>Showing {role.modules.length} of 5 apps for {role.personName}</span>
        <span className="font-mono">Esc to close</span>
      </div>
    </dialog>
  );
}

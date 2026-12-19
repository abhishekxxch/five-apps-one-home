import { useMemo, useState } from 'react';
import {
  ArrowRight,
  Bell,
  Check,
  MessageSquare,
  PhoneCall,
  Search,
  Send,
  Inbox,
  Lock,
} from 'lucide-react';
import { useWorkspace } from '../context/WorkspaceContext';
import type { Route } from '../lib/router';
import type { ModuleKey } from '../components/ui/StatusTag';
import {
  Alert,
  Button,
  Card,
  CardBody,
  CardHeader,
  CardTitle,
  DataTable,
  EmptyState,
  Input,
  ModuleTag,
  StatusTag,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  Tabs,
  WaitingTag,
} from '../components/ui';

interface HomePageProps {
  onNavigate: (route: Route) => void;
}

type OwnershipFilter = 'all' | 'us' | 'client';
type ModuleFilter = 'all' | ModuleKey;

export function HomePage({ onNavigate }: HomePageProps) {
  const {
    role,
    roleId,
    setRoleId,
    canAccess,
    clients,
    attentionItems,
    waitingCounts,
    toggleItemWaiting,
    sendNudge,
  } = useWorkspace();

  const [ownershipFilter, setOwnershipFilter] = useState<OwnershipFilter>('all');
  const [moduleFilter, setModuleFilter] = useState<ModuleFilter>('all');
  const [query, setQuery] = useState('');

  const nextCallClient = useMemo(
    () =>
      clients
        .filter((c) => c.nextCall)
        .sort((a, b) => (a.nextCall?.minutesAway ?? 999) - (b.nextCall?.minutesAway ?? 999))[0],
    [clients]
  );

  const upcomingCalls = useMemo(
    () =>
      clients
        .filter((c) => c.nextCall)
        .sort((a, b) => (a.nextCall?.minutesAway ?? 999) - (b.nextCall?.minutesAway ?? 999)),
    [clients]
  );

  const effectiveModuleFilter: ModuleFilter =
    moduleFilter === 'all' || canAccess(moduleFilter) ? moduleFilter : 'all';

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    return attentionItems.filter((item) => {
      if (ownershipFilter !== 'all' && item.waitingOn !== ownershipFilter) return false;
      if (effectiveModuleFilter !== 'all' && item.module !== effectiveModuleFilter) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.clientName.toLowerCase().includes(q) ||
        item.waitingReason.toLowerCase().includes(q) ||
        item.owner.toLowerCase().includes(q) ||
        item.module.toLowerCase().includes(q)
      );
    });
  }, [attentionItems, effectiveModuleFilter, ownershipFilter, query]);

  const moduleBreakdown = useMemo(() => {
    const list: Array<{ key: ModuleKey; label: string; us: number; client: number }> = [
      { key: 'projects', label: 'Projects', us: 0, client: 0 },
      { key: 'finance', label: 'Finance', us: 0, client: 0 },
      { key: 'hiring', label: 'Hiring', us: 0, client: 0 },
      { key: 'sales', label: 'Sales', us: 0, client: 0 },
    ];
    for (const item of attentionItems) {
      const target = list.find((m) => m.key === item.module);
      if (!target) continue;
      if (item.waitingOn === 'us') target.us += 1;
      else if (item.waitingOn === 'client') target.client += 1;
    }
    return list.filter((m) => canAccess(m.key));
  }, [attentionItems, canAccess]);

  const usCount = attentionItems.filter((i) => i.waitingOn === 'us').length;
  const clientCount = attentionItems.filter((i) => i.waitingOn === 'client').length;

  function clearFilters() {
    setOwnershipFilter('all');
    setModuleFilter('all');
    setQuery('');
  }

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-[24px] font-semibold tracking-[-0.025em] leading-[1.25] text-ink">
            Home
          </h1>
          <p className="mt-1 text-[14px] text-ink-secondary leading-[1.45]">
            Sat, Dec 19 · What needs attention today for{' '}
            <span className="font-medium text-ink">{role.personName}</span> across{' '}
            {role.modules.length} of 5 apps.
          </p>
        </div>
        {nextCallClient && (
          <Button
            variant="primary"
            leftIcon={<PhoneCall className="h-4 w-4" />}
            rightIcon={<ArrowRight className="h-4 w-4" />}
            onClick={() => onNavigate({ name: 'client-call', clientId: nextCallClient.id })}
          >
            {nextCallClient.name} call · {nextCallClient.nextCall?.countdownLabel}
          </Button>
        )}
      </div>

      {/* Upcoming call alert with last message right up top */}
      {nextCallClient && (
        <Alert
          tone="waiting-us"
          title={`Call in ${nextCallClient.nextCall?.minutesAway} minutes: ${nextCallClient.name} (${nextCallClient.nextCall?.title})`}
          action={
            <>
              <Button
                size="sm"
                variant="secondary"
                rightIcon={<ArrowRight className="h-3.5 w-3.5" />}
                onClick={() => onNavigate({ name: 'client-call', clientId: nextCallClient.id })}
              >
                Open full call brief
              </Button>
              {roleId === 'editor' && (
                <Button size="sm" variant="ghost" onClick={() => setRoleId('full')}>
                  Switch to All 5 apps
                </Button>
              )}
            </>
          }
        >
          <span className="font-medium">
            Last from {nextCallClient.lastMessage.senderName} ({nextCallClient.lastMessage.channel}, {nextCallClient.lastMessage.relativeTime}):
          </span>{' '}
          “{nextCallClient.lastMessage.body}”
        </Alert>
      )}

      {/* Split Ownership Summary: Waiting on us vs Waiting on client */}
      <div className="grid gap-3 sm:grid-cols-2">
        <button
          type="button"
          onClick={() => setOwnershipFilter(ownershipFilter === 'us' ? 'all' : 'us')}
          className="text-left rounded-[var(--radius-md)] focus-visible:outline-offset-2"
          aria-pressed={ownershipFilter === 'us'}
        >
          <Card
            tone="waiting-us"
            padding="md"
            className={
              ownershipFilter === 'us'
                ? 'ring-2 ring-us-dot ring-offset-2 ring-offset-canvas'
                : 'hover:border-[#e6a68a] transition-colors'
            }
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <WaitingTag waitingOn="us" />
                <p className="mt-2 text-[13.5px] font-medium text-[#7c2d12]">
                  Ball is in our court today
                </p>
              </div>
              <span className="tabular-nums text-[28px] font-semibold tracking-[-0.03em] leading-none text-us">
                {usCount}
              </span>
            </div>
            <div className="mt-3 flex flex-wrap gap-x-3 gap-y-1 text-[12px] text-[#7c2d12]/90">
              {moduleBreakdown.map((m) => (
                <span key={m.key} className="tabular-nums">
                  {m.label}: <strong className="font-semibold">{m.us}</strong>
                </span>
              ))}
            </div>
          </Card>
        </button>

        <button
          type="button"
          onClick={() => setOwnershipFilter(ownershipFilter === 'client' ? 'all' : 'client')}
          className="text-left rounded-[var(--radius-md)] focus-visible:outline-offset-2"
          aria-pressed={ownershipFilter === 'client'}
        >
          <Card
            tone="waiting-client"
            padding="md"
            className={
              ownershipFilter === 'client'
                ? 'ring-2 ring-client-dot ring-offset-2 ring-offset-canvas'
                : 'hover:border-[#93c5fd] transition-colors'
            }
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <WaitingTag waitingOn="client" />
                <p className="mt-2 text-[13.5px] font-medium text-[#1e3a8a]">
                  Waiting on approvals, wire, or feedback
                </p>
              </div>
              <span className="tabular-nums text-[28px] font-semibold tracking-[-0.03em] leading-none text-client">
                {clientCount}
              </span>
            </div>
            <div className="mt-3 flex flex-wrap gap-x-3 gap-y-1 text-[12px] text-[#1e3a8a]/90">
              {moduleBreakdown.map((m) => (
                <span key={m.key} className="tabular-nums">
                  {m.label}: <strong className="font-semibold">{m.client}</strong>
                </span>
              ))}
            </div>
          </Card>
        </button>
      </div>

      {/* Role-scoped note when in Editor view */}
      {roleId === 'editor' && (
        <Alert
          tone="info"
          action={
            <Button size="sm" variant="secondary" onClick={() => setRoleId('full')}>
              Preview full 5-app view
            </Button>
          }
        >
          <span className="inline-flex items-center gap-1.5 font-medium">
            <Lock className="h-3.5 w-3.5 text-ink-muted" aria-hidden="true" />
            Editor view active:
          </span>{' '}
          Showing {waitingCounts.us} items waiting on us across Projects and Clients only. Finance, Hiring, and Sales are hidden so editors stay focused.
        </Alert>
      )}

      {/* Main Attention Queue */}
      <section aria-labelledby="attention-heading" className="space-y-3">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="space-y-1">
            <h2 id="attention-heading" className="text-[18px] font-semibold tracking-[-0.015em] text-ink">
              Attention queue
            </h2>
          </div>
          <div className="w-full md:w-[280px]">
            <Input
              aria-label="Filter attention queue"
              placeholder="Search client, task, invoice…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              leftIcon={<Search className="h-4 w-4" />}
            />
          </div>
        </div>

        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
          <Tabs
            ariaLabel="Filter by who is waiting"
            value={ownershipFilter}
            onChange={setOwnershipFilter}
            items={[
              { id: 'all', label: 'All open', count: attentionItems.length },
              { id: 'us', label: 'Waiting on us', count: usCount },
              { id: 'client', label: 'Waiting on client', count: clientCount },
            ]}
          />

          <Tabs
            variant="segmented"
            ariaLabel="Filter by app"
            value={effectiveModuleFilter}
            onChange={setModuleFilter}
            items={[
              { id: 'all', label: 'All apps' },
              ...moduleBreakdown.map((m) => ({
                id: m.key,
                label: m.label,
              })),
            ]}
          />
        </div>

        {filteredItems.length === 0 ? (
          <EmptyState
            icon={<Inbox className="h-5 w-5" aria-hidden="true" />}
            title="Nothing matches those filters"
            description="Every item matching your current view is clear. Reset filters to check the rest of today’s queue."
            action={
              <Button size="sm" variant="secondary" onClick={clearFilters}>
                Clear filters
              </Button>
            }
          />
        ) : (
          <DataTable>
            <TableHeader>
              <TableHead>What needs doing</TableHead>
              <TableHead className="hidden sm:table-cell">App</TableHead>
              <TableHead>Waiting on</TableHead>
              <TableHead className="hidden md:table-cell" align="right">
                Due / Amount
              </TableHead>
              <TableHead align="right">Action</TableHead>
            </TableHeader>
            <TableBody>
              {filteredItems.map((item) => (
                <TableRow
                  key={`${item.module}-${item.id}`}
                  indicator={item.waitingOn === 'none' ? 'none' : item.waitingOn === 'us' ? 'waiting-us' : 'waiting-client'}
                >
                  <TableCell>
                    <button
                      type="button"
                      onClick={() => onNavigate({ name: 'client-call', clientId: item.clientId })}
                      className="text-left group/link focus-visible:outline-none focus-visible:underline"
                    >
                      <p className="font-medium text-ink group-hover/link:text-accent transition-colors leading-[1.35]">
                        {item.title}
                      </p>
                      <p className="mt-0.5 text-[12px] text-ink-secondary leading-[1.4]">
                        <span className="font-medium text-ink-secondary">{item.clientName}</span>
                        {' · '}
                        {item.waitingReason}
                      </p>
                    </button>
                    <div className="mt-1.5 flex items-center gap-2 sm:hidden">
                      <ModuleTag module={item.module} />
                      <span className="tabular-nums text-[12px] text-ink-muted">
                        {item.meta ? `${item.meta} · ` : ''}
                        {item.dueLabel}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell className="hidden sm:table-cell">
                    <ModuleTag module={item.module} />
                  </TableCell>
                  <TableCell>
                    <WaitingTag waitingOn={item.waitingOn} />
                  </TableCell>
                  <TableCell align="right" numeric className="hidden md:table-cell">
                    <p
                      className={
                        item.dueLabel.includes('Overdue')
                          ? 'font-medium text-danger'
                          : 'font-medium text-ink'
                      }
                    >
                      {item.meta && item.meta.startsWith('$') ? item.meta : item.dueLabel}
                    </p>
                    {item.meta && item.meta.startsWith('$') && (
                      <p
                        className={
                          item.dueLabel.includes('Overdue')
                            ? 'text-[12px] text-danger'
                            : 'text-[12px] text-ink-muted'
                        }
                      >
                        {item.dueLabel}
                      </p>
                    )}
                  </TableCell>
                  <TableCell align="right">
                    <div className="inline-flex items-center justify-end gap-1.5">
                      {item.waitingOn === 'us' ? (
                        <>
                          <Button
                            size="sm"
                            variant="secondary"
                            leftIcon={<Send className="h-3.5 w-3.5" />}
                            onClick={() => toggleItemWaiting(item, 'client')}
                            title="Hand off to client"
                            className="hidden lg:inline-flex"
                          >
                            Send
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            leftIcon={<Check className="h-3.5 w-3.5" />}
                            onClick={() => toggleItemWaiting(item, 'none')}
                            aria-label={`Mark ${item.title} done`}
                          >
                            Done
                          </Button>
                        </>
                      ) : (
                        <>
                          <Button
                            size="sm"
                            variant="secondary"
                            leftIcon={<Bell className="h-3.5 w-3.5" />}
                            onClick={() => sendNudge(item.clientName, item.title)}
                          >
                            Nudge
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => toggleItemWaiting(item, 'none')}
                            className="hidden lg:inline-flex"
                            aria-label={`Mark ${item.title} resolved`}
                          >
                            Clear
                          </Button>
                        </>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </DataTable>
        )}
      </section>

      {/* Upcoming Calls Today */}
      <section aria-labelledby="calls-heading" className="space-y-3 pt-2">
        <div className="flex items-center justify-between">
          <h2 id="calls-heading" className="text-[18px] font-semibold tracking-[-0.015em] text-ink">
            Calls today
          </h2>
          <Button
            size="sm"
            variant="ghost"
            rightIcon={<ArrowRight className="h-3.5 w-3.5" />}
            onClick={() => onNavigate({ name: 'clients' })}
          >
            All clients
          </Button>
        </div>

        <div className="grid gap-3 md:grid-cols-2">
          {upcomingCalls.map((client) => {
            const clientUs = attentionItems.filter(
              (i) => i.clientId === client.id && i.waitingOn === 'us'
            ).length;
            const clientWait = attentionItems.filter(
              (i) => i.clientId === client.id && i.waitingOn === 'client'
            ).length;

            return (
              <Card key={client.id} interactive>
                <CardHeader>
                  <div className="min-w-0">
                    <CardTitle>{client.name}</CardTitle>
                    <p className="mt-0.5 text-[12.5px] text-ink-secondary">
                      {client.nextCall?.whenLabel} · {client.nextCall?.title}
                    </p>
                  </div>
                  <StatusTag
                    tone={client.nextCall && client.nextCall.minutesAway <= 30 ? 'waiting-us' : 'neutral'}
                    label={client.nextCall?.countdownLabel ?? ''}
                    showDot
                  />
                </CardHeader>
                <CardBody className="space-y-3">
                  <div className="flex items-start gap-2 text-[13px] text-ink-secondary leading-[1.45]">
                    <MessageSquare className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ink-muted" aria-hidden="true" />
                    <p className="line-clamp-2">
                      <span className="font-medium text-ink">{client.lastMessage.senderName}:</span>{' '}
                      “{client.lastMessage.body}”
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-border">
                    <div className="flex items-center gap-2 text-[12px] tabular-nums">
                      <span className="font-medium text-us">{clientUs} on us</span>
                      <span className="text-ink-muted">·</span>
                      <span className="font-medium text-client">{clientWait} on client</span>
                    </div>
                    <Button
                      size="sm"
                      variant="secondary"
                      rightIcon={<ArrowRight className="h-3.5 w-3.5" />}
                      onClick={() => onNavigate({ name: 'client-call', clientId: client.id })}
                    >
                      Open brief
                    </Button>
                  </div>
                </CardBody>
              </Card>
            );
          })}
        </div>
      </section>
    </div>
  );
}

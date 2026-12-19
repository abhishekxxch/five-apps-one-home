import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Bell,
  Check,
  CheckSquare,
  Clock,
  Lock,
  Mail,
  MessageSquare,
  Phone,
  Plus,
  Send,
  Square,
  Video,
  Inbox,
} from 'lucide-react';
import { useWorkspace } from '../context/WorkspaceContext';
import { formatCurrency } from '../data/studioData';
import type { Route } from '../lib/router';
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

interface ClientCallPageProps {
  clientId: string;
  onNavigate: (route: Route) => void;
}

type SectionTab = 'all' | 'projects' | 'finance' | 'hiring' | 'sales';

export function ClientCallPage({ clientId, onNavigate }: ClientCallPageProps) {
  const {
    roleId,
    setRoleId,
    canAccess,
    clients,
    projects,
    invoices,
    hiring,
    sales,
    attentionItems,
    clientNotes,
    addClientNote,
    toggleItemWaiting,
    sendNudge,
    pushNotice,
  } = useWorkspace();

  const client = clients.find((c) => c.id === clientId) ?? clients[0];

  const [tab, setTab] = useState<SectionTab>('all');
  const [noteInput, setNoteInput] = useState('');
  const [checkedPoints, setCheckedPoints] = useState<Record<string, boolean>>({});
  const [replyOpen, setReplyOpen] = useState(false);
  const [replyDraft, setReplyDraft] = useState('');

  const clientProjects = useMemo(
    () => projects.filter((p) => p.clientId === client.id),
    [client.id, projects]
  );
  const clientInvoices = useMemo(
    () => invoices.filter((i) => i.clientId === client.id),
    [client.id, invoices]
  );
  const clientHiring = useMemo(
    () => hiring.filter((h) => h.clientId === client.id),
    [client.id, hiring]
  );
  const clientSales = useMemo(
    () => sales.filter((s) => s.clientId === client.id),
    [client.id, sales]
  );

  const clientOpenItems = useMemo(
    () => attentionItems.filter((item) => item.clientId === client.id),
    [attentionItems, client.id]
  );

  const waitingOnUs = useMemo(
    () => clientOpenItems.filter((i) => i.waitingOn === 'us'),
    [clientOpenItems]
  );
  const waitingOnClient = useMemo(
    () => clientOpenItems.filter((i) => i.waitingOn === 'client'),
    [clientOpenItems]
  );

  const notes = clientNotes[client.id] ?? [];

  const availableTabs = useMemo(() => {
    const items: Array<{ id: SectionTab; label: string; count?: number }> = [
      { id: 'all', label: 'All parts', count: clientOpenItems.length },
      { id: 'projects', label: 'Projects', count: clientProjects.length },
    ];
    if (canAccess('finance')) {
      items.push({ id: 'finance', label: 'Finance', count: clientInvoices.length });
    }
    if (canAccess('hiring')) {
      items.push({ id: 'hiring', label: 'Hiring', count: clientHiring.length });
    }
    if (canAccess('sales')) {
      items.push({ id: 'sales', label: 'Sales', count: clientSales.length });
    }
    return items;
  }, [canAccess, clientHiring.length, clientInvoices.length, clientOpenItems.length, clientProjects.length, clientSales.length]);

  const activeTab: SectionTab = availableTabs.some((t) => t.id === tab) ? tab : 'all';

  function handleAddNote(e: React.FormEvent) {
    e.preventDefault();
    if (!noteInput.trim()) return;
    addClientNote(client.id, noteInput);
    setNoteInput('');
  }

  function handleSendReply(e: React.FormEvent) {
    e.preventDefault();
    if (!replyDraft.trim()) return;
    pushNotice(
      'success',
      `Reply sent to ${client.primaryContact.name} via ${client.lastMessage.channel}.`
    );
    setReplyDraft('');
    setReplyOpen(false);
  }

  return (
    <div className="space-y-5">
      {/* Compact Top Bar: Client Identity + Call Timing + Quick Actions (ABOVE THE FOLD) */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <Button
              size="sm"
              variant="ghost"
              leftIcon={<ArrowLeft className="h-3.5 w-3.5" />}
              onClick={() => onNavigate({ name: 'home' })}
              className="-ml-2"
            >
              Home
            </Button>
            <StatusTag
              tone={
                client.nextCall && client.nextCall.minutesAway <= 30
                  ? 'waiting-us'
                  : client.health === 'attention'
                  ? 'warning'
                  : 'success'
              }
              label={
                client.nextCall
                  ? `${client.nextCall.whenLabel} · ${client.nextCall.countdownLabel}`
                  : client.healthLabel
              }
              icon={client.nextCall ? <Clock className="h-3 w-3 shrink-0" aria-hidden="true" /> : undefined}
            />
            {roleId === 'full' && (
              <span className="tabular-nums text-[12.5px] font-medium text-ink-secondary">
                {formatCurrency(client.retainerMonthly)}/mo retainer
              </span>
            )}
          </div>

          <div className="mt-1.5 flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <h1 className="text-[24px] font-semibold tracking-[-0.025em] leading-[1.2] text-ink">
              {client.name}
            </h1>
            <p className="text-[13.5px] text-ink-secondary">
              {client.nextCall ? client.nextCall.title : client.industry}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <label className="sr-only" htmlFor="client-switcher">
            Switch client brief
          </label>
          <select
            id="client-switcher"
            value={client.id}
            onChange={(e) => onNavigate({ name: 'client-call', clientId: e.target.value })}
            className="h-8 rounded-[var(--radius-sm)] border border-border-strong bg-surface px-2.5 text-[13px] text-ink focus:outline-none focus:border-accent"
          >
            {clients.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
                {c.nextCall ? ` (${c.nextCall.countdownLabel})` : ''}
              </option>
            ))}
          </select>

          {client.nextCall && (
            <Button
              size="sm"
              variant="primary"
              leftIcon={<Video className="h-3.5 w-3.5" />}
              onClick={() =>
                pushNotice('info', `Opening video room for ${client.name} (${client.nextCall?.title}).`)
              }
            >
              {client.nextCall.meetLabel}
            </Button>
          )}
        </div>
      </div>

      {/* ABOVE-THE-FOLD: Last thing the client said (ALWAYS visible without scrolling!) */}
      <Card tone="quote" className="overflow-hidden">
        <div className="flex flex-col gap-3 p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-accent text-[11px] font-semibold text-white">
                {client.primaryContact.initials}
              </span>
              <span className="text-[13.5px] font-semibold text-ink">
                Last thing {client.lastMessage.senderName} said
              </span>
              <StatusTag
                tone="neutral"
                label={`${client.lastMessage.channel} · ${client.lastMessage.channelDetail}`}
                icon={<MessageSquare className="h-3 w-3 shrink-0" aria-hidden="true" />}
              />
            </div>
            <span className="tabular-nums text-[12px] text-ink-muted">
              {client.lastMessage.timestamp} ({client.lastMessage.relativeTime})
            </span>
          </div>

          <blockquote className="text-[15.5px] sm:text-[16.5px] font-medium leading-[1.48] tracking-[-0.01em] text-ink max-w-[82ch]">
            “{client.lastMessage.body}”
          </blockquote>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-border">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[12.5px] text-ink-secondary">
              <span className="inline-flex items-center gap-1.5">
                <Mail className="h-3.5 w-3.5 text-ink-muted" aria-hidden="true" />
                {client.primaryContact.email}
              </span>
              <span className="inline-flex items-center gap-1.5 tabular-nums">
                <Phone className="h-3.5 w-3.5 text-ink-muted" aria-hidden="true" />
                {client.primaryContact.phone}
              </span>
            </div>

            <Button
              size="sm"
              variant={replyOpen ? 'ghost' : 'secondary'}
              leftIcon={<Send className="h-3.5 w-3.5" />}
              onClick={() => setReplyOpen((prev) => !prev)}
            >
              {replyOpen ? 'Close reply' : client.lastMessage.replyActionLabel}
            </Button>
          </div>

          {replyOpen && (
            <form
              onSubmit={handleSendReply}
              className="flex flex-col sm:flex-row items-stretch sm:items-end gap-2 pt-2"
            >
              <Input
                containerClassName="flex-1"
                label={`Reply via ${client.lastMessage.channel}`}
                placeholder={`Write a quick note to ${client.primaryContact.name}…`}
                value={replyDraft}
                onChange={(e) => setReplyDraft(e.target.value)}
                autoFocus
              />
              <Button type="submit" variant="primary" size="md" leftIcon={<Send className="h-3.5 w-3.5" />}>
                Send reply
              </Button>
            </form>
          )}
        </div>
      </Card>

      {/* ABOVE-THE-FOLD: Side-by-side Waiting on us vs Waiting on client */}
      <div className="grid gap-3 md:grid-cols-2">
        <Card tone="waiting-us">
          <div className="flex items-center justify-between gap-2 px-4 py-2.5 border-b border-us-border">
            <WaitingTag waitingOn="us" />
            <span className="tabular-nums text-[13px] font-semibold text-us">
              {waitingOnUs.length} open
            </span>
          </div>
          <div className="p-3.5">
            {waitingOnUs.length === 0 ? (
              <p className="text-[13px] text-[#7c2d12]/80">
                Nothing blocking on our side right now.
              </p>
            ) : (
              <ul role="list" className="space-y-2">
                {waitingOnUs.map((item) => (
                  <li
                    key={`${item.module}-${item.id}`}
                    className="flex items-start justify-between gap-2.5 text-[13px] leading-[1.4]"
                  >
                    <div className="min-w-0">
                      <p className="font-medium text-ink">{item.title}</p>
                      <p className="text-[12px] text-[#7c2d12]/90">
                        <span className="capitalize font-medium">{item.module}</span> · {item.owner} · {item.dueLabel}
                      </p>
                    </div>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="shrink-0 h-7 px-2 text-[#7c2d12] hover:bg-us-border/40"
                      onClick={() => toggleItemWaiting(item, 'none')}
                      aria-label={`Mark ${item.title} done`}
                    >
                      <Check className="h-3.5 w-3.5" />
                    </Button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </Card>

        <Card tone="waiting-client">
          <div className="flex items-center justify-between gap-2 px-4 py-2.5 border-b border-client-border">
            <WaitingTag waitingOn="client" />
            <span className="tabular-nums text-[13px] font-semibold text-client">
              {waitingOnClient.length} open
            </span>
          </div>
          <div className="p-3.5">
            {waitingOnClient.length === 0 ? (
              <p className="text-[13px] text-[#1e3a8a]/80">
                No pending approvals or payments from {client.name}.
              </p>
            ) : (
              <ul role="list" className="space-y-2">
                {waitingOnClient.map((item) => (
                  <li
                    key={`${item.module}-${item.id}`}
                    className="flex items-start justify-between gap-2.5 text-[13px] leading-[1.4]"
                  >
                    <div className="min-w-0">
                      <p className="font-medium text-ink">{item.title}</p>
                      <p className="text-[12px] text-[#1e3a8a]/90">
                        <span className="capitalize font-medium">{item.module}</span>
                        {item.meta ? ` · ${item.meta}` : ''} · {item.dueLabel}
                      </p>
                    </div>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="shrink-0 h-7 px-2 text-[#1e3a8a] hover:bg-client-border/45"
                      onClick={() => sendNudge(client.name, item.title)}
                      aria-label={`Nudge client on ${item.title}`}
                    >
                      <Bell className="h-3.5 w-3.5" />
                    </Button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </Card>
      </div>

      {/* Role restriction note in Editor mode */}
      {roleId === 'editor' && (
        <Alert
          tone="info"
          action={
            <Button size="sm" variant="secondary" onClick={() => setRoleId('full')}>
              Show all 5 apps
            </Button>
          }
        >
          <span className="inline-flex items-center gap-1.5 font-medium">
            <Lock className="h-3.5 w-3.5 text-ink-muted" aria-hidden="true" />
            Showing Projects & Clients for your Editor role.
          </span>{' '}
          Finance, Hiring, and Sales sections for {client.name} are hidden.
        </Alert>
      )}

      {/* Below the fold: Connected context from every part of the app */}
      <Tabs
        ariaLabel="Client brief sections"
        value={activeTab}
        onChange={setTab}
        items={availableTabs}
      />

      <div className="grid gap-5 lg:grid-cols-[1fr_320px] items-start">
        <div className="space-y-5 min-w-0">
          {/* Projects */}
          {(activeTab === 'all' || activeTab === 'projects') && (
            <section className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <h2 className="text-[16px] font-semibold tracking-[-0.01em] text-ink">Projects</h2>
                  <ModuleTag module="projects" />
                </div>
                <span className="tabular-nums text-[12px] text-ink-muted">
                  {clientProjects.length} items
                </span>
              </div>
              {clientProjects.length === 0 ? (
                <EmptyState
                  compact
                  icon={<Inbox className="h-4 w-4" />}
                  title="No active projects"
                  description="No project tasks are currently linked to this client."
                />
              ) : (
                <DataTable>
                  <TableHeader>
                    <TableHead>Deliverable</TableHead>
                    <TableHead>Waiting on</TableHead>
                    <TableHead align="right">Due / Action</TableHead>
                  </TableHeader>
                  <TableBody>
                    {clientProjects.map((p) => (
                      <TableRow key={p.id}>
                        <TableCell>
                          <p className="font-medium text-ink">{p.title}</p>
                          <p className="text-[12px] text-ink-secondary">
                            {p.projectName} · {p.waitingReason}
                          </p>
                        </TableCell>
                        <TableCell>
                          <WaitingTag waitingOn={p.waitingOn} />
                        </TableCell>
                        <TableCell align="right">
                          <div className="inline-flex items-center gap-2">
                            <span className="tabular-nums text-[12px] text-ink-secondary hidden sm:inline">
                              {p.dueLabel}
                            </span>
                            {p.waitingOn !== 'none' && (
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() =>
                                  toggleItemWaiting(
                                    { id: p.id, module: 'projects', title: p.title },
                                    'none'
                                  )
                                }
                              >
                                Done
                              </Button>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </DataTable>
              )}
            </section>
          )}

          {/* Finance */}
          {canAccess('finance') && (activeTab === 'all' || activeTab === 'finance') && (
            <section className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <h2 className="text-[16px] font-semibold tracking-[-0.01em] text-ink">Finance</h2>
                  <ModuleTag module="finance" />
                </div>
                <span className="tabular-nums text-[12px] text-ink-muted">
                  {clientInvoices.length} records
                </span>
              </div>
              {clientInvoices.length === 0 ? (
                <EmptyState
                  compact
                  icon={<Inbox className="h-4 w-4" />}
                  title="No open invoices"
                  description="All billing for this client is settled."
                />
              ) : (
                <DataTable>
                  <TableHeader>
                    <TableHead>Invoice / PO</TableHead>
                    <TableHead>Waiting on</TableHead>
                    <TableHead align="right">Amount</TableHead>
                  </TableHeader>
                  <TableBody>
                    {clientInvoices.map((inv) => (
                      <TableRow key={inv.id}>
                        <TableCell>
                          <p className="font-medium text-ink">
                            <span className="font-mono text-[12.5px]">{inv.code}</span> · {inv.description}
                          </p>
                          <p className="text-[12px] text-ink-secondary">{inv.waitingReason}</p>
                        </TableCell>
                        <TableCell>
                          <WaitingTag waitingOn={inv.waitingOn} />
                        </TableCell>
                        <TableCell align="right" numeric>
                          <p className="font-medium text-ink">{formatCurrency(inv.amount)}</p>
                          <p
                            className={
                              inv.status === 'Overdue'
                                ? 'text-[12px] text-danger'
                                : 'text-[12px] text-ink-muted'
                            }
                          >
                            {inv.dueLabel}
                          </p>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </DataTable>
              )}
            </section>
          )}

          {/* Hiring */}
          {canAccess('hiring') && (activeTab === 'all' || activeTab === 'hiring') && (
            <section className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <h2 className="text-[16px] font-semibold tracking-[-0.01em] text-ink">Hiring</h2>
                  <ModuleTag module="hiring" />
                </div>
                <span className="tabular-nums text-[12px] text-ink-muted">
                  {clientHiring.length} candidates
                </span>
              </div>
              {clientHiring.length === 0 ? (
                <EmptyState
                  compact
                  icon={<Inbox className="h-4 w-4" />}
                  title={`No open roles for ${client.name}`}
                  description="This client doesn’t have an active embedded hire right now."
                  action={
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => onNavigate({ name: 'hiring' })}
                    >
                      Open Hiring
                    </Button>
                  }
                />
              ) : (
                <DataTable>
                  <TableHeader>
                    <TableHead>Candidate & role</TableHead>
                    <TableHead>Waiting on</TableHead>
                    <TableHead align="right">Target start</TableHead>
                  </TableHeader>
                  <TableBody>
                    {clientHiring.map((h) => (
                      <TableRow key={h.id}>
                        <TableCell>
                          <p className="font-medium text-ink">
                            {h.candidateName} · <span className="font-normal text-ink-secondary">{h.stage}</span>
                          </p>
                          <p className="text-[12px] text-ink-secondary">
                            {h.roleTitle} — {h.waitingReason}
                          </p>
                        </TableCell>
                        <TableCell>
                          <WaitingTag waitingOn={h.waitingOn} />
                        </TableCell>
                        <TableCell align="right" numeric className="text-ink-secondary">
                          {h.targetStart}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </DataTable>
              )}
            </section>
          )}

          {/* Sales */}
          {canAccess('sales') && (activeTab === 'all' || activeTab === 'sales') && (
            <section className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <h2 className="text-[16px] font-semibold tracking-[-0.01em] text-ink">Sales</h2>
                  <ModuleTag module="sales" />
                </div>
                <span className="tabular-nums text-[12px] text-ink-muted">
                  {clientSales.length} items
                </span>
              </div>
              {clientSales.length === 0 ? (
                <EmptyState
                  compact
                  icon={<Inbox className="h-4 w-4" />}
                  title="No active opportunities"
                  description="No expansion or renewal deals are open for this client."
                />
              ) : (
                <DataTable>
                  <TableHeader>
                    <TableHead>Opportunity</TableHead>
                    <TableHead>Waiting on</TableHead>
                    <TableHead align="right">Value</TableHead>
                  </TableHeader>
                  <TableBody>
                    {clientSales.map((s) => (
                      <TableRow key={s.id}>
                        <TableCell>
                          <p className="font-medium text-ink">{s.opportunityName}</p>
                          <p className="text-[12px] text-ink-secondary">
                            {s.stage} · {s.waitingReason}
                          </p>
                        </TableCell>
                        <TableCell>
                          <WaitingTag waitingOn={s.waitingOn} />
                        </TableCell>
                        <TableCell align="right" numeric>
                          <p className="font-medium text-ink">{s.valueLabel}</p>
                          <p className="text-[12px] text-ink-muted">{s.dueLabel}</p>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </DataTable>
              )}
            </section>
          )}
        </div>

        {/* Right Rail: Agenda Checklist + Account Summary + Notes */}
        <aside className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Call checklist</CardTitle>
            </CardHeader>
            <CardBody className="space-y-2">
              {client.talkingPoints.map((pt, i) => {
                const key = `${client.id}-${i}`;
                const checked = Boolean(checkedPoints[key]);
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setCheckedPoints((prev) => ({ ...prev, [key]: !checked }))}
                    className="flex w-full items-start gap-2.5 rounded-[var(--radius-sm)] p-1.5 text-left text-[13px] leading-[1.45] transition-colors hover:bg-subtle"
                  >
                    {checked ? (
                      <CheckSquare className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                    ) : (
                      <Square className="mt-0.5 h-4 w-4 shrink-0 text-ink-muted" aria-hidden="true" />
                    )}
                    <span className={checked ? 'line-through text-ink-muted' : 'text-ink'}>
                      {pt}
                    </span>
                  </button>
                );
              })}
            </CardBody>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Account notes</CardTitle>
            </CardHeader>
            <CardBody className="space-y-3">
              <p className="text-[13px] text-ink-secondary leading-[1.5]">
                {client.summaryNote}
              </p>

              <form onSubmit={handleAddNote} className="space-y-2 pt-2 border-t border-border">
                <Input
                  label="Quick call note"
                  placeholder="Capture a decision or follow-up…"
                  value={noteInput}
                  onChange={(e) => setNoteInput(e.target.value)}
                />
                <Button
                  type="submit"
                  size="sm"
                  variant="secondary"
                  leftIcon={<Plus className="h-3.5 w-3.5" />}
                  disabled={!noteInput.trim()}
                >
                  Save note
                </Button>
              </form>

              {notes.length > 0 && (
                <ul role="list" className="space-y-2 pt-2 border-t border-border">
                  {notes.map((n, idx) => (
                    <li
                      key={`${client.id}-note-${idx}`}
                      className="rounded-[var(--radius-sm)] bg-subtle px-3 py-2 text-[12.5px] text-ink leading-[1.45]"
                    >
                      {n}
                    </li>
                  ))}
                </ul>
              )}
            </CardBody>
          </Card>
        </aside>
      </div>
    </div>
  );
}

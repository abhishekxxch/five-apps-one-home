import { useMemo, useState } from 'react';
import { Bell, Check, Inbox, Search } from 'lucide-react';
import { useWorkspace } from '../context/WorkspaceContext';
import type { Route } from '../lib/router';
import {
  Button,
  DataTable,
  EmptyState,
  Input,
  StatusTag,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  Tabs,
  WaitingTag,
} from '../components/ui';

export function ProjectsPage({ onNavigate }: { onNavigate: (route: Route) => void }) {
  const { projects, getClientById, toggleItemWaiting, sendNudge } = useWorkspace();
  const [filter, setFilter] = useState<'all' | 'us' | 'client' | 'done'>('all');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return projects.filter((p) => {
      if (filter === 'us' && p.waitingOn !== 'us') return false;
      if (filter === 'client' && p.waitingOn !== 'client') return false;
      if (filter === 'done' && p.waitingOn !== 'none') return false;
      if (!q) return true;
      const client = getClientById(p.clientId)?.name ?? '';
      return (
        p.title.toLowerCase().includes(q) ||
        p.projectName.toLowerCase().includes(q) ||
        p.owner.toLowerCase().includes(q) ||
        client.toLowerCase().includes(q)
      );
    });
  }, [filter, getClientById, projects, query]);

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-[24px] font-semibold tracking-[-0.025em] leading-[1.25] text-ink">
            Projects
          </h1>
          <p className="mt-1 text-[14px] text-ink-secondary">
            Active deliverables across clients, grouped by whose move is next.
          </p>
        </div>
        <div className="w-full sm:w-[260px]">
          <Input
            aria-label="Search projects"
            placeholder="Search deliverable or client…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            leftIcon={<Search className="h-4 w-4" />}
          />
        </div>
      </div>

      <Tabs
        ariaLabel="Filter projects"
        value={filter}
        onChange={setFilter}
        items={[
          { id: 'all', label: 'All', count: projects.length },
          { id: 'us', label: 'Waiting on us', count: projects.filter((p) => p.waitingOn === 'us').length },
          { id: 'client', label: 'Waiting on client', count: projects.filter((p) => p.waitingOn === 'client').length },
          { id: 'done', label: 'Complete', count: projects.filter((p) => p.waitingOn === 'none').length },
        ]}
      />

      {filtered.length === 0 ? (
        <EmptyState
          icon={<Inbox className="h-5 w-5" />}
          title="No matching deliverables"
          description="Try clearing the search or choosing another tab."
          action={
            <Button size="sm" variant="secondary" onClick={() => { setFilter('all'); setQuery(''); }}>
              Reset filters
            </Button>
          }
        />
      ) : (
        <DataTable>
          <TableHeader>
            <TableHead>Deliverable</TableHead>
            <TableHead className="hidden md:table-cell">Client</TableHead>
            <TableHead>Waiting on</TableHead>
            <TableHead className="hidden sm:table-cell">Stage</TableHead>
            <TableHead align="right">Due / Action</TableHead>
          </TableHeader>
          <TableBody>
            {filtered.map((p) => {
              const client = getClientById(p.clientId);
              return (
                <TableRow key={p.id}>
                  <TableCell>
                    <p className="font-medium text-ink">{p.title}</p>
                    <p className="text-[12px] text-ink-secondary">{p.projectName} · {p.waitingReason}</p>
                  </TableCell>
                  <TableCell className="hidden md:table-cell">
                    <button
                      type="button"
                      onClick={() => onNavigate({ name: 'client-call', clientId: p.clientId })}
                      className="font-medium text-accent hover:underline"
                    >
                      {client?.name ?? p.clientId}
                    </button>
                  </TableCell>
                  <TableCell>
                    <WaitingTag waitingOn={p.waitingOn} />
                  </TableCell>
                  <TableCell className="hidden sm:table-cell">
                    <StatusTag
                      tone={
                        p.stage === 'Complete'
                          ? 'success'
                          : p.stage === 'Blocked'
                          ? 'danger'
                          : p.stage === 'Review'
                          ? 'warning'
                          : 'neutral'
                      }
                      label={p.stage}
                      showDot
                    />
                  </TableCell>
                  <TableCell align="right">
                    <div className="inline-flex items-center gap-2">
                      <span
                        className={
                          p.dueLabel.includes('Overdue')
                            ? 'hidden lg:inline tabular-nums text-[12px] font-medium text-danger'
                            : 'hidden lg:inline tabular-nums text-[12px] text-ink-secondary'
                        }
                      >
                        {p.dueLabel}
                      </span>
                      {p.waitingOn === 'us' && (
                        <Button
                          size="sm"
                          variant="ghost"
                          leftIcon={<Check className="h-3.5 w-3.5" />}
                          onClick={() =>
                            toggleItemWaiting({ id: p.id, module: 'projects', title: p.title }, 'none')
                          }
                        >
                          Done
                        </Button>
                      )}
                      {p.waitingOn === 'client' && (
                        <Button
                          size="sm"
                          variant="secondary"
                          leftIcon={<Bell className="h-3.5 w-3.5" />}
                          onClick={() => sendNudge(client?.name ?? 'Client', p.title)}
                        >
                          Nudge
                        </Button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </DataTable>
      )}
    </div>
  );
}

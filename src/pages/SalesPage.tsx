import { useState } from 'react';
import { Bell, Check } from 'lucide-react';
import { useWorkspace } from '../context/WorkspaceContext';
import { formatCurrency } from '../data/studioData';
import type { Route } from '../lib/router';
import {
  Button,
  Card,
  DataTable,
  StatusTag,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  Tabs,
  WaitingTag,
} from '../components/ui';

export function SalesPage({ onNavigate }: { onNavigate: (route: Route) => void }) {
  const { sales, getClientById, toggleItemWaiting, sendNudge } = useWorkspace();
  const [filter, setFilter] = useState<'all' | 'us' | 'client'>('all');

  const visible = sales.filter((s) => (filter === 'all' ? true : s.waitingOn === filter));
  const totalPipeline = sales.reduce((sum, s) => sum + s.valueAnnual, 0);

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-[24px] font-semibold tracking-[-0.025em] leading-[1.25] text-ink">
            Sales
          </h1>
          <p className="mt-1 text-[14px] text-ink-secondary">
            Renewals, expansions, and open redlines tied to active accounts.
          </p>
        </div>
        <Card padding="sm" className="inline-flex items-baseline gap-2.5 self-start sm:self-auto">
          <span className="text-[12px] text-ink-secondary">Annualized open value</span>
          <span className="tabular-nums text-[16px] font-semibold text-ink">
            {formatCurrency(totalPipeline)}
          </span>
        </Card>
      </div>

      <Tabs
        ariaLabel="Filter opportunities"
        value={filter}
        onChange={setFilter}
        items={[
          { id: 'all', label: 'All open', count: sales.length },
          { id: 'us', label: 'Waiting on us', count: sales.filter((s) => s.waitingOn === 'us').length },
          { id: 'client', label: 'Waiting on client', count: sales.filter((s) => s.waitingOn === 'client').length },
        ]}
      />

      <DataTable>
        <TableHeader>
          <TableHead>Opportunity</TableHead>
          <TableHead className="hidden md:table-cell">Client</TableHead>
          <TableHead>Waiting on</TableHead>
          <TableHead className="hidden sm:table-cell">Stage</TableHead>
          <TableHead align="right">Value</TableHead>
          <TableHead align="right">Action</TableHead>
        </TableHeader>
        <TableBody>
          {visible.map((s) => {
            const client = getClientById(s.clientId);
            return (
              <TableRow key={s.id}>
                <TableCell>
                  <p className="font-medium text-ink">{s.opportunityName}</p>
                  <p className="text-[12px] text-ink-secondary">{s.nextStep}</p>
                </TableCell>
                <TableCell className="hidden md:table-cell">
                  <button
                    type="button"
                    onClick={() => onNavigate({ name: 'client-call', clientId: s.clientId })}
                    className="font-medium text-accent hover:underline"
                  >
                    {client?.name ?? s.clientId}
                  </button>
                </TableCell>
                <TableCell>
                  <WaitingTag waitingOn={s.waitingOn} />
                </TableCell>
                <TableCell className="hidden sm:table-cell">
                  <StatusTag
                    tone={
                      s.stage === 'Signed'
                        ? 'success'
                        : s.stage === 'Redline'
                        ? 'warning'
                        : 'neutral'
                    }
                    label={s.stage}
                    showDot
                  />
                </TableCell>
                <TableCell align="right" numeric>
                  <p className="font-medium text-ink">{s.valueLabel}</p>
                  <p className="text-[12px] text-ink-muted">{s.dueLabel}</p>
                </TableCell>
                <TableCell align="right">
                  {s.waitingOn === 'us' ? (
                    <Button
                      size="sm"
                      variant="ghost"
                      leftIcon={<Check className="h-3.5 w-3.5" />}
                      onClick={() =>
                        toggleItemWaiting(
                          { id: s.id, module: 'sales', title: s.opportunityName },
                          'client'
                        )
                      }
                    >
                      Send
                    </Button>
                  ) : s.waitingOn === 'client' ? (
                    <Button
                      size="sm"
                      variant="secondary"
                      leftIcon={<Bell className="h-3.5 w-3.5" />}
                      onClick={() => sendNudge(client?.name ?? 'Client', s.opportunityName)}
                    >
                      Nudge
                    </Button>
                  ) : (
                    <StatusTag tone="success" label="Signed" />
                  )}
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </DataTable>
    </div>
  );
}

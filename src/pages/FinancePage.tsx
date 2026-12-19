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

export function FinancePage({ onNavigate }: { onNavigate: (route: Route) => void }) {
  const { invoices, getClientById, toggleItemWaiting, sendNudge } = useWorkspace();
  const [filter, setFilter] = useState<'all' | 'us' | 'client' | 'paid'>('all');

  const visible = invoices.filter((inv) => {
    if (filter === 'us') return inv.waitingOn === 'us';
    if (filter === 'client') return inv.waitingOn === 'client';
    if (filter === 'paid') return inv.waitingOn === 'none';
    return true;
  });

  const totalOutstanding = invoices
    .filter((i) => i.waitingOn !== 'none')
    .reduce((sum, i) => sum + i.amount, 0);
  const totalOverdue = invoices
    .filter((i) => i.status === 'Overdue')
    .reduce((sum, i) => sum + i.amount, 0);
  const totalPendingSend = invoices
    .filter((i) => i.waitingOn === 'us')
    .reduce((sum, i) => sum + i.amount, 0);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-[24px] font-semibold tracking-[-0.025em] leading-[1.25] text-ink">
          Finance
        </h1>
        <p className="mt-1 text-[14px] text-ink-secondary">
          Open invoices, pending PO amendments, and payment follow-ups.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <Card padding="md">
          <p className="text-[12.5px] font-medium text-ink-secondary">Open balance</p>
          <p className="mt-1 tabular-nums text-[22px] font-semibold tracking-[-0.02em] text-ink">
            {formatCurrency(totalOutstanding)}
          </p>
        </Card>
        <Card tone="waiting-us" padding="md">
          <p className="text-[12.5px] font-medium text-[#7c2d12]">To send (waiting on us)</p>
          <p className="mt-1 tabular-nums text-[22px] font-semibold tracking-[-0.02em] text-us">
            {formatCurrency(totalPendingSend)}
          </p>
        </Card>
        <Card tone="waiting-client" padding="md">
          <p className="text-[12.5px] font-medium text-[#1e3a8a]">Overdue (waiting on client)</p>
          <p className="mt-1 tabular-nums text-[22px] font-semibold tracking-[-0.02em] text-client">
            {formatCurrency(totalOverdue)}
          </p>
        </Card>
      </div>

      <Tabs
        ariaLabel="Filter invoices"
        value={filter}
        onChange={setFilter}
        items={[
          { id: 'all', label: 'All', count: invoices.length },
          { id: 'us', label: 'Waiting on us', count: invoices.filter((i) => i.waitingOn === 'us').length },
          { id: 'client', label: 'Waiting on client', count: invoices.filter((i) => i.waitingOn === 'client').length },
          { id: 'paid', label: 'Paid', count: invoices.filter((i) => i.waitingOn === 'none').length },
        ]}
      />

      <DataTable>
        <TableHeader>
          <TableHead>Invoice / PO</TableHead>
          <TableHead className="hidden md:table-cell">Client</TableHead>
          <TableHead>Waiting on</TableHead>
          <TableHead className="hidden sm:table-cell">Status</TableHead>
          <TableHead align="right">Amount</TableHead>
          <TableHead align="right">Action</TableHead>
        </TableHeader>
        <TableBody>
          {visible.map((inv) => {
            const client = getClientById(inv.clientId);
            return (
              <TableRow key={inv.id}>
                <TableCell>
                  <p className="font-medium text-ink">
                    <span className="font-mono text-[12.5px]">{inv.code}</span> · {inv.description}
                  </p>
                  <p className="text-[12px] text-ink-secondary">{inv.waitingReason}</p>
                </TableCell>
                <TableCell className="hidden md:table-cell">
                  <button
                    type="button"
                    onClick={() => onNavigate({ name: 'client-call', clientId: inv.clientId })}
                    className="font-medium text-accent hover:underline"
                  >
                    {client?.name ?? inv.clientId}
                  </button>
                </TableCell>
                <TableCell>
                  <WaitingTag waitingOn={inv.waitingOn} />
                </TableCell>
                <TableCell className="hidden sm:table-cell">
                  <StatusTag
                    tone={
                      inv.status === 'Paid'
                        ? 'success'
                        : inv.status === 'Overdue'
                        ? 'danger'
                        : inv.status === 'Due soon'
                        ? 'warning'
                        : 'neutral'
                    }
                    label={inv.status}
                    showDot
                  />
                </TableCell>
                <TableCell align="right" numeric>
                  <p className="font-medium text-ink">{formatCurrency(inv.amount)}</p>
                  <p className="text-[12px] text-ink-muted">{inv.dueLabel}</p>
                </TableCell>
                <TableCell align="right">
                  {inv.waitingOn === 'us' ? (
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() =>
                        toggleItemWaiting({ id: inv.id, module: 'finance', title: inv.code }, 'client')
                      }
                    >
                      Mark sent
                    </Button>
                  ) : inv.waitingOn === 'client' ? (
                    <Button
                      size="sm"
                      variant="ghost"
                      leftIcon={<Bell className="h-3.5 w-3.5" />}
                      onClick={() => sendNudge(client?.name ?? 'Client', inv.code)}
                    >
                      Nudge
                    </Button>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-[12px] text-success">
                      <Check className="h-3.5 w-3.5" /> Settled
                    </span>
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

import { useState } from 'react';
import { Bell, Check } from 'lucide-react';
import { useWorkspace } from '../context/WorkspaceContext';
import type { Route } from '../lib/router';
import {
  Button,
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

export function HiringPage({ onNavigate }: { onNavigate: (route: Route) => void }) {
  const { hiring, getClientById, toggleItemWaiting, sendNudge } = useWorkspace();
  const [filter, setFilter] = useState<'all' | 'us' | 'client'>('all');

  const visible = hiring.filter((h) => (filter === 'all' ? true : h.waitingOn === filter));

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-[24px] font-semibold tracking-[-0.025em] leading-[1.25] text-ink">
          Hiring
        </h1>
        <p className="mt-1 text-[14px] text-ink-secondary">
          Embedded and freelance roles linked directly to the client accounts they serve.
        </p>
      </div>

      <Tabs
        ariaLabel="Filter candidates"
        value={filter}
        onChange={setFilter}
        items={[
          { id: 'all', label: 'All candidates', count: hiring.length },
          { id: 'us', label: 'Waiting on us', count: hiring.filter((h) => h.waitingOn === 'us').length },
          { id: 'client', label: 'Waiting on client', count: hiring.filter((h) => h.waitingOn === 'client').length },
        ]}
      />

      <DataTable>
        <TableHeader>
          <TableHead>Candidate & role</TableHead>
          <TableHead className="hidden md:table-cell">Client account</TableHead>
          <TableHead>Waiting on</TableHead>
          <TableHead className="hidden sm:table-cell">Stage</TableHead>
          <TableHead align="right">Target start</TableHead>
          <TableHead align="right">Action</TableHead>
        </TableHeader>
        <TableBody>
          {visible.map((h) => {
            const client = getClientById(h.clientId);
            return (
              <TableRow key={h.id}>
                <TableCell>
                  <p className="font-medium text-ink">{h.candidateName}</p>
                  <p className="text-[12px] text-ink-secondary">
                    {h.roleTitle} · {h.waitingReason}
                  </p>
                </TableCell>
                <TableCell className="hidden md:table-cell">
                  <button
                    type="button"
                    onClick={() => onNavigate({ name: 'client-call', clientId: h.clientId })}
                    className="font-medium text-accent hover:underline"
                  >
                    {client?.name ?? h.clientId}
                  </button>
                </TableCell>
                <TableCell>
                  <WaitingTag waitingOn={h.waitingOn} />
                </TableCell>
                <TableCell className="hidden sm:table-cell">
                  <StatusTag
                    tone={h.stage === 'Placed' ? 'success' : 'neutral'}
                    label={h.stage}
                    showDot
                  />
                </TableCell>
                <TableCell align="right" numeric className="text-ink-secondary">
                  {h.targetStart}
                </TableCell>
                <TableCell align="right">
                  {h.waitingOn === 'us' ? (
                    <Button
                      size="sm"
                      variant="ghost"
                      leftIcon={<Check className="h-3.5 w-3.5" />}
                      onClick={() =>
                        toggleItemWaiting(
                          { id: h.id, module: 'hiring', title: h.candidateName },
                          'none'
                        )
                      }
                    >
                      Done
                    </Button>
                  ) : h.waitingOn === 'client' ? (
                    <Button
                      size="sm"
                      variant="secondary"
                      leftIcon={<Bell className="h-3.5 w-3.5" />}
                      onClick={() => sendNudge(client?.name ?? 'Client', `${h.candidateName} review`)}
                    >
                      Nudge
                    </Button>
                  ) : (
                    <StatusTag tone="success" label="Placed" />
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

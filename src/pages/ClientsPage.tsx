import { useMemo, useState } from 'react';
import { ArrowRight, MessageSquare, Search } from 'lucide-react';
import { useWorkspace } from '../context/WorkspaceContext';
import { formatCurrency } from '../data/studioData';
import type { Route } from '../lib/router';
import {
  Button,
  Card,
  CardBody,
  CardHeader,
  CardTitle,
  EmptyState,
  Input,
  StatusTag,
} from '../components/ui';

export function ClientsPage({ onNavigate }: { onNavigate: (route: Route) => void }) {
  const { clients, attentionItems, roleId } = useWorkspace();
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return clients;
    return clients.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.primaryContact.name.toLowerCase().includes(q) ||
        c.industry.toLowerCase().includes(q) ||
        c.lastMessage.body.toLowerCase().includes(q)
    );
  }, [clients, query]);

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-[24px] font-semibold tracking-[-0.025em] leading-[1.25] text-ink">
            Clients
          </h1>
          <p className="mt-1 text-[14px] text-ink-secondary">
            Every account pulls its last message, projects{roleId === 'full' ? ', invoices, hiring, and renewals' : ''} into one call brief.
          </p>
        </div>
        <div className="w-full sm:w-[260px]">
          <Input
            aria-label="Search clients"
            placeholder="Search client or contact…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            leftIcon={<Search className="h-4 w-4" />}
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<Search className="h-5 w-5" />}
          title="No clients match"
          description="Clear the search to view all active studio accounts."
          action={
            <Button size="sm" variant="secondary" onClick={() => setQuery('')}>
              Clear search
            </Button>
          }
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {filtered.map((client) => {
            const us = attentionItems.filter((i) => i.clientId === client.id && i.waitingOn === 'us').length;
            const waitingClient = attentionItems.filter((i) => i.clientId === client.id && i.waitingOn === 'client').length;
            return (
              <Card key={client.id} interactive className="flex flex-col">
                <CardHeader>
                  <div className="min-w-0">
                    <CardTitle>{client.name}</CardTitle>
                    <p className="mt-0.5 text-[12.5px] text-ink-secondary">
                      {client.primaryContact.name} · {client.primaryContact.role}
                    </p>
                  </div>
                  <StatusTag
                    tone={
                      client.health === 'attention'
                        ? 'warning'
                        : client.health === 'onboarding'
                        ? 'neutral'
                        : 'success'
                    }
                    label={client.nextCall ? client.nextCall.countdownLabel : client.healthLabel}
                    showDot
                  />
                </CardHeader>
                <CardBody className="flex flex-1 flex-col gap-3">
                  <div className="rounded-[var(--radius-sm)] bg-subtle px-3 py-2.5 text-[13px] leading-[1.45] text-ink">
                    <div className="mb-1 flex items-center justify-between gap-2 text-[11.5px] text-ink-muted">
                      <span className="inline-flex items-center gap-1.5 font-medium text-ink-secondary">
                        <MessageSquare className="h-3 w-3" aria-hidden="true" />
                        {client.lastMessage.channel}
                      </span>
                      <span className="tabular-nums">{client.lastMessage.relativeTime}</span>
                    </div>
                    <p className="line-clamp-2">“{client.lastMessage.body}”</p>
                  </div>

                  <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-border">
                    <div className="flex items-center gap-2 text-[12px] tabular-nums">
                      <span className="font-medium text-us">{us} on us</span>
                      <span className="text-ink-muted">·</span>
                      <span className="font-medium text-client">{waitingClient} on client</span>
                      {roleId === 'full' && (
                        <>
                          <span className="text-ink-muted">·</span>
                          <span className="text-ink-secondary">
                            {formatCurrency(client.retainerMonthly)}/mo
                          </span>
                        </>
                      )}
                    </div>
                    <Button
                      size="sm"
                      variant="secondary"
                      rightIcon={<ArrowRight className="h-3.5 w-3.5" />}
                      onClick={() => onNavigate({ name: 'client-call', clientId: client.id })}
                    >
                      Call brief
                    </Button>
                  </div>
                </CardBody>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}

import { useState } from 'react';
import {
  Search,
  Send,
  Inbox,
  ArrowRight,
  RotateCcw,
  Trash2,
  FolderKanban,
  Receipt,
  Check,
} from 'lucide-react';
import {
  Alert,
  Button,
  Card,
  CardBody,
  CardDescription,
  CardFooter,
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

const COLOR_GROUPS = [
  {
    name: 'Surfaces & Neutrals',
    note: 'Warm architectural paper ground with a quiet stone sidebar layer.',
    swatches: [
      { token: '--color-canvas', label: 'Canvas', hex: '#F6F6F3', bg: 'bg-canvas', border: true },
      { token: '--color-sidebar', label: 'Sidebar', hex: '#EEEEE9', bg: 'bg-sidebar', border: true },
      { token: '--color-surface', label: 'Surface', hex: '#FFFFFF', bg: 'bg-surface', border: true },
      { token: '--color-subtle', label: 'Subtle', hex: '#F1F1EC', bg: 'bg-subtle', border: true },
      { token: '--color-border', label: 'Border', hex: '#DFDFD8', bg: 'bg-border', border: false },
      { token: '--color-ink', label: 'Ink primary', hex: '#1A1B18', bg: 'bg-ink', border: false },
      { token: '--color-ink-secondary', label: 'Ink secondary', hex: '#52544D', bg: 'bg-ink-secondary', border: false },
      { token: '--color-ink-muted', label: 'Ink muted', hex: '#666860', bg: 'bg-ink-muted', border: false },
    ],
  },
  {
    name: 'Ownership Semantics (Core Differentiator)',
    note: 'Opposite warm/cool hues so “Waiting on us” vs “Waiting on client” reads in a glance.',
    swatches: [
      { token: '--color-us', label: 'Waiting on us', hex: '#9A3412', bg: 'bg-us', border: false },
      { token: '--color-us-bg', label: 'Us surface', hex: '#FFF5F0', bg: 'bg-us-bg', border: true },
      { token: '--color-client', label: 'Waiting on client', hex: '#1E40AF', bg: 'bg-client', border: false },
      { token: '--color-client-bg', label: 'Client surface', hex: '#EFF6FF', bg: 'bg-client-bg', border: true },
    ],
  },
  {
    name: 'Brand & Status',
    note: 'One disciplined pine accent plus standard semantic states for all five apps.',
    swatches: [
      { token: '--color-accent', label: 'Primary pine', hex: '#1D4F45', bg: 'bg-accent', border: false },
      { token: '--color-accent-soft', label: 'Accent soft', hex: '#E7F0ED', bg: 'bg-accent-soft', border: true },
      { token: '--color-success', label: 'Success', hex: '#166534', bg: 'bg-success', border: false },
      { token: '--color-warning', label: 'Warning', hex: '#854D0E', bg: 'bg-warning', border: false },
      { token: '--color-danger', label: 'Danger', hex: '#991B1B', bg: 'bg-danger', border: false },
      { token: '--color-neutral', label: 'Neutral', hex: '#474942', bg: 'bg-neutral', border: false },
    ],
  },
];

const TYPE_SCALE = [
  { name: 'Page title', token: '24px / 600', tracking: '-0.025em', leading: '1.25', sample: 'Before the client call', className: 'text-[24px] font-semibold tracking-[-0.025em] leading-[1.25]' },
  { name: 'Section heading', token: '18px / 600', tracking: '-0.015em', leading: '1.35', sample: 'Waiting on us across 5 apps', className: 'text-[18px] font-semibold tracking-[-0.015em] leading-[1.35]' },
  { name: 'Card title', token: '15px / 600', tracking: '-0.01em', leading: '1.35', sample: 'Harborline Media · Q1 Brand Film', className: 'text-[15px] font-semibold tracking-[-0.01em] leading-[1.35]' },
  { name: 'Body default', token: '14px / 400', tracking: '0', leading: '1.5', sample: 'One calm system keeps Projects, Clients, Finance, Hiring, and Sales legible.', className: 'text-[14px] font-normal leading-[1.5]' },
  { name: 'Body compact / Table', token: '13.5px / 400', tracking: '0', leading: '1.45', sample: 'INV-1042 · November Retainer · $18,500', className: 'text-[13.5px] font-normal leading-[1.45] tabular-nums' },
  { name: 'Label / Tag', token: '12px / 500', tracking: '0', leading: '1.4', sample: 'Waiting on client · Overdue 4d', className: 'text-[12px] font-medium leading-[1.4]' },
  { name: 'Token / Code', token: '12px / Mono', tracking: '0', leading: '1.4', sample: '--color-accent: #1d4f45', className: 'font-mono text-[12px] text-ink-secondary leading-[1.4]' },
];

const SPACING_SCALE = [
  { token: 'space-1', px: 4, use: 'Tight icon/text gap' },
  { token: 'space-2', px: 8, use: 'Inline controls, badge row' },
  { token: 'space-3', px: 12, use: 'Compact card padding, nav rows' },
  { token: 'space-4', px: 16, use: 'Default card padding, table cells' },
  { token: 'space-5', px: 20, use: 'Large card padding, call header' },
  { token: 'space-6', px: 24, use: 'Section gap, page horizontal pad' },
  { token: 'space-8', px: 32, use: 'Major block separation' },
  { token: 'space-12', px: 48, use: 'Empty state vertical breathing room' },
];

export function DesignSystemPage() {
  const [section, setSection] = useState<'foundations' | 'components'>('foundations');
  const [demoLoading, setDemoLoading] = useState(false);
  const [demoEmail, setDemoEmail] = useState('nadia@harborline.co');
  const [demoTab, setDemoTab] = useState<'all' | 'us' | 'client'>('all');
  const [selectedRow, setSelectedRow] = useState('row-1');
  const [showAlert, setShowAlert] = useState(true);

  function triggerLoading() {
    setDemoLoading(true);
    window.setTimeout(() => setDemoLoading(false), 1200);
  }

  const emailError =
    demoEmail && !demoEmail.includes('@') ? 'Enter a valid email address with an @ symbol.' : undefined;

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between border-b border-border pb-5">
        <div>
          <h1 className="text-[24px] font-semibold tracking-[-0.025em] leading-[1.25] text-ink">
            Design System
          </h1>
          <p className="mt-1.5 max-w-[64ch] text-[14px] text-ink-secondary leading-[1.5]">
            Shared tokens and 8 core components used across Projects, Clients, Finance, Hiring, and Sales. No screen uses one-off styles outside this set.
          </p>
        </div>
        <Tabs
          variant="segmented"
          ariaLabel="Design system sections"
          value={section}
          onChange={setSection}
          items={[
            { id: 'foundations', label: 'Foundations' },
            { id: 'components', label: '8 Components' },
          ]}
        />
      </div>

      {/* Show Foundations */}
      {section === 'foundations' && (
        <div className="space-y-8">
          {/* Colors */}
          <section aria-labelledby="ds-colors" className="space-y-4">
            <div>
              <h2 id="ds-colors" className="text-[18px] font-semibold tracking-[-0.015em] text-ink">
                Colours
              </h2>
              <p className="mt-1 text-[13.5px] text-ink-secondary">
                Restrained warm neutrals keep daily density calm. Semantic hues reserve contrast for ownership and status.
              </p>
            </div>

            <div className="space-y-5">
              {COLOR_GROUPS.map((group) => (
                <div key={group.name} className="space-y-2.5">
                  <div>
                    <h3 className="text-[14px] font-semibold text-ink">{group.name}</h3>
                    <p className="text-[12.5px] text-ink-secondary">{group.note}</p>
                  </div>
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                    {group.swatches.map((sw) => (
                      <Card key={sw.token} padding="sm" className="flex flex-col gap-2">
                        <div
                          className={`h-11 w-full rounded-[var(--radius-sm)] ${sw.bg} ${
                            sw.border ? 'border border-border' : ''
                          }`}
                        />
                        <div>
                          <p className="text-[13px] font-medium text-ink leading-tight">{sw.label}</p>
                          <p className="mt-0.5 font-mono text-[11px] text-ink-muted">
                            {sw.hex}
                          </p>
                          <p className="font-mono text-[10.5px] text-ink-muted truncate">
                            {sw.token}
                          </p>
                        </div>
                      </Card>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Type Scale */}
          <section aria-labelledby="ds-type" className="space-y-4">
            <div>
              <h2 id="ds-type" className="text-[18px] font-semibold tracking-[-0.015em] text-ink">
                Type scale
              </h2>
              <p className="mt-1 text-[13.5px] text-ink-secondary">
                Geist for all interface text, with tabular numerals on amounts and dates. JetBrains Mono only for IDs and tokens.
              </p>
            </div>

            <Card>
              <div className="divide-y divide-border">
                {TYPE_SCALE.map((row) => (
                  <div
                    key={row.name}
                    className="flex flex-col gap-1.5 px-4 py-3.5 sm:flex-row sm:items-baseline sm:justify-between"
                  >
                    <div className="sm:w-[200px] shrink-0">
                      <p className="text-[13px] font-medium text-ink">{row.name}</p>
                      <p className="font-mono text-[11px] text-ink-muted tabular-nums">
                        {row.token} · lh {row.leading}
                      </p>
                    </div>
                    <p className={`min-w-0 flex-1 text-ink ${row.className}`}>{row.sample}</p>
                  </div>
                ))}
              </div>
            </Card>
          </section>

          {/* Spacing Scale */}
          <section aria-labelledby="ds-spacing" className="space-y-4">
            <div>
              <h2 id="ds-spacing" className="text-[18px] font-semibold tracking-[-0.015em] text-ink">
                Spacing scale
              </h2>
              <p className="mt-1 text-[13.5px] text-ink-secondary">
                Strict 4px base rhythm across cards, tables, navigation, and page gutters.
              </p>
            </div>

            <Card>
              <div className="divide-y divide-border">
                {SPACING_SCALE.map((step) => (
                  <div
                    key={step.token}
                    className="grid grid-cols-[96px_64px_1fr] sm:grid-cols-[120px_72px_180px_1fr] items-center gap-3 px-4 py-2.5 text-[13px]"
                  >
                    <span className="font-mono text-[12px] text-ink">{step.token}</span>
                    <span className="font-mono text-[12px] text-ink-muted tabular-nums">
                      {step.px}px
                    </span>
                    <div className="flex items-center">
                      <div
                        className="h-3 rounded-[2px] bg-accent"
                        style={{ width: `${Math.min(step.px * 3, 160)}px` }}
                      />
                    </div>
                    <span className="hidden sm:block text-ink-secondary">{step.use}</span>
                  </div>
                ))}
              </div>
            </Card>
          </section>

          <div className="flex justify-end">
            <Button
              variant="primary"
              rightIcon={<ArrowRight className="h-4 w-4" />}
              onClick={() => setSection('components')}
            >
              View 8 core components
            </Button>
          </div>
        </div>
      )}

      {/* Components */}
      {section === 'components' && (
        <div className="space-y-6">
          {/* 1. Button */}
          <ComponentSection
            number="1"
            name="Button"
            description="Four variants, two sizes, explicit disabled and loading states. Primary pine is reserved for the main action on a screen."
          >
            <div className="flex flex-wrap items-center gap-2.5">
              <Button variant="primary" leftIcon={<Send className="h-3.5 w-3.5" />}>
                Send update
              </Button>
              <Button variant="secondary">Save draft</Button>
              <Button variant="ghost">Cancel</Button>
              <Button variant="danger" leftIcon={<Trash2 className="h-3.5 w-3.5" />}>
                Archive
              </Button>
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-2.5 pt-4 border-t border-border">
              <Button size="sm" variant="primary" loading={demoLoading} onClick={triggerLoading}>
                {demoLoading ? 'Saving…' : 'Test loading'}
              </Button>
              <Button size="sm" variant="secondary" disabled>
                Disabled
              </Button>
              <Button size="sm" variant="secondary" leftIcon={<Check className="h-3.5 w-3.5" />}>
                Mark done
              </Button>
            </div>
          </ComponentSection>

          {/* 2. Input */}
          <ComponentSection
            number="2"
            name="Input"
            description="Always paired with a visible label, optional helper text, inline error state, or leading search icon."
          >
            <div className="grid gap-4 sm:grid-cols-3">
              <Input
                label="Search records"
                placeholder="Client, invoice, or project…"
                leftIcon={<Search className="h-4 w-4" />}
                hint="Uses Cmd+K globally in the shell."
              />
              <Input
                label="Client contact email"
                type="email"
                value={demoEmail}
                onChange={(e) => setDemoEmail(e.target.value)}
                error={emailError}
                hint={!emailError ? 'Remove @ to preview validation error.' : undefined}
              />
              <Input
                label="Account owner"
                value="Maya Patel"
                disabled
                hint="Managed in workspace settings."
              />
            </div>
          </ComponentSection>

          {/* 3. Status Tag */}
          <ComponentSection
            number="3"
            name="Status tag"
            description="Every tag pairs color with an icon and plain text so ownership and state never rely on color alone."
          >
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <WaitingTag waitingOn="us" />
                <WaitingTag waitingOn="client" />
                <WaitingTag waitingOn="none" />
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <StatusTag tone="success" label="Paid" />
                <StatusTag tone="warning" label="Due soon" />
                <StatusTag tone="danger" label="Overdue · 4d" />
                <StatusTag tone="neutral" label="Draft" />
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <ModuleTag module="projects" />
                <ModuleTag module="clients" />
                <ModuleTag module="finance" />
                <ModuleTag module="hiring" />
                <ModuleTag module="sales" />
              </div>
            </div>
          </ComponentSection>

          {/* 4. Tabs */}
          <ComponentSection
            number="4"
            name="Tabs"
            description="Accessible ARIA tablist with arrow-key support. Underline for primary page filtering; segmented for compact toggles."
          >
            <div className="space-y-5">
              <Tabs
                ariaLabel="Demo underline tabs"
                value={demoTab}
                onChange={setDemoTab}
                items={[
                  { id: 'all', label: 'All open', count: 12 },
                  { id: 'us', label: 'Waiting on us', count: 6 },
                  { id: 'client', label: 'Waiting on client', count: 6 },
                ]}
              />
              <div>
                <Tabs
                  variant="segmented"
                  ariaLabel="Demo segmented tabs"
                  value={demoTab}
                  onChange={setDemoTab}
                  items={[
                    { id: 'all', label: 'All' },
                    { id: 'us', label: 'Us (6)' },
                    { id: 'client', label: 'Client (6)' },
                  ]}
                />
              </div>
            </div>
          </ComponentSection>

          {/* 5. Table Row */}
          <ComponentSection
            number="5"
            name="Table row"
            description="Consistent row padding, right-aligned tabular numerals, keyboard Enter activation, and hover/selected states."
          >
            <DataTable>
              <TableHeader>
                <TableHead>Item</TableHead>
                <TableHead>App</TableHead>
                <TableHead>Ownership</TableHead>
                <TableHead align="right">Value / Due</TableHead>
              </TableHeader>
              <TableBody>
                <TableRow
                  selected={selectedRow === 'row-1'}
                  onActivate={() => setSelectedRow('row-1')}
                >
                  <TableCell>
                    <p className="font-medium text-ink">Q1 Brand Film — swap end-card URL</p>
                    <p className="text-[12px] text-ink-secondary">Harborline Media · Rohan Verma</p>
                  </TableCell>
                  <TableCell>
                    <ModuleTag module="projects" />
                  </TableCell>
                  <TableCell>
                    <WaitingTag waitingOn="us" />
                  </TableCell>
                  <TableCell align="right" numeric className="text-ink-secondary">
                    Today, 5:00 PM
                  </TableCell>
                </TableRow>
                <TableRow
                  selected={selectedRow === 'row-2'}
                  onActivate={() => setSelectedRow('row-2')}
                >
                  <TableCell>
                    <p className="font-medium text-ink">INV-1042 · November Retainer</p>
                    <p className="text-[12px] text-ink-secondary">Harborline Media · AP wire release</p>
                  </TableCell>
                  <TableCell>
                    <ModuleTag module="finance" />
                  </TableCell>
                  <TableCell>
                    <WaitingTag waitingOn="client" />
                  </TableCell>
                  <TableCell align="right" numeric className="font-medium text-ink">
                    $18,500
                  </TableCell>
                </TableRow>
              </TableBody>
            </DataTable>
          </ComponentSection>

          {/* 6. Card */}
          <ComponentSection
            number="6"
            name="Card"
            description="Flat 1px border surface (never nested shadow-on-border). Composable header, body, and footer slots."
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <Card>
                <CardHeader>
                  <div>
                    <CardTitle>Harborline Media</CardTitle>
                    <CardDescription>Retainer · $18,500/mo · Call in 10 min</CardDescription>
                  </div>
                  <StatusTag tone="warning" label="Needs attention" showDot />
                </CardHeader>
                <CardBody>
                  <p className="text-[13.5px] text-ink-secondary leading-[1.5]">
                    2 active projects, 1 overdue invoice, 2 embedded candidates, and 1 renewal redline.
                  </p>
                </CardBody>
                <CardFooter>
                  <span className="inline-flex items-center gap-1.5 text-[12px] text-ink-muted">
                    <FolderKanban className="h-3.5 w-3.5" aria-hidden="true" />
                    Last note 17h ago
                  </span>
                  <Button size="sm" variant="secondary">
                    Open brief
                  </Button>
                </CardFooter>
              </Card>

              <Card tone="waiting-us" padding="md">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-[14px] font-semibold text-us">Waiting on us</p>
                  <span className="tabular-nums text-[20px] font-semibold text-us leading-none">
                    4
                  </span>
                </div>
                <p className="mt-2 text-[13px] text-[#7c2d12] leading-[1.45]">
                  Tonal card surface reserved strictly for urgent ownership summaries and verbatim client callouts.
                </p>
                <div className="mt-3 flex items-center gap-2 text-[12px] text-[#7c2d12]">
                  <Receipt className="h-3.5 w-3.5" aria-hidden="true" />
                  Includes PO-881 ($6,200) and redline reply
                </div>
              </Card>
            </div>
          </ComponentSection>

          {/* 7. Alert */}
          <ComponentSection
            number="7"
            name="Alert"
            description="Subtle tinted surface with crisp 1px border — no heavy colored left stripes. Supports actions and dismissal."
          >
            <div className="space-y-2.5">
              {showAlert ? (
                <Alert
                  tone="waiting-us"
                  title="Call with Harborline Media starts in 10 minutes"
                  onDismiss={() => setShowAlert(false)}
                  action={
                    <Button size="sm" variant="secondary">
                      Open call brief
                    </Button>
                  }
                >
                  Nadia asked about the end-card URL swap and the Jan 6 editor start date in her last Slack message.
                </Alert>
              ) : (
                <Button
                  size="sm"
                  variant="ghost"
                  leftIcon={<RotateCcw className="h-3.5 w-3.5" />}
                  onClick={() => setShowAlert(true)}
                >
                  Restore dismissed alert
                </Button>
              )}
              <Alert tone="waiting-client" title="3 items are waiting on client feedback">
                Music tracks, Elena Torres portfolio, and INV-1042 wire transfer are all on Harborline’s side.
              </Alert>
              <Alert tone="success">Call note saved locally for Harborline Media.</Alert>
              <Alert tone="danger" title="Invoice INV-1042 is 4 days overdue">
                Confirm payment date during today’s 10:00 AM sync.
              </Alert>
            </div>
          </ComponentSection>

          {/* 8. Empty State */}
          <ComponentSection
            number="8"
            name="Empty state"
            description="Never render a blank white box. Explain why the list is empty and offer the next useful action."
          >
            <EmptyState
              icon={<Inbox className="h-5 w-5" aria-hidden="true" />}
              title="No open roles for Kestrel Audio"
              description="This client doesn’t have an active embedded hire right now. Open Hiring when they request dedicated studio support."
              action={
                <Button size="sm" variant="secondary">
                  Open Hiring
                </Button>
              }
            />
          </ComponentSection>
        </div>
      )}
    </div>
  );
}

function ComponentSection({
  number,
  name,
  description,
  children,
}: {
  number: string;
  name: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <section className="grid gap-4 lg:grid-cols-[260px_1fr] items-start border-t border-border pt-6 first:border-t-0 first:pt-0">
      <div>
        <h2 className="text-[16px] font-semibold tracking-[-0.01em] text-ink">
          {number}. {name}
        </h2>
        <p className="mt-1 text-[13px] text-ink-secondary leading-[1.5]">{description}</p>
      </div>
      <div>{children}</div>
    </section>
  );
}

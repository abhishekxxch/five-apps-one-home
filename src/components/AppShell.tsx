import { useEffect, useState, type ReactNode } from 'react';
import {
  Home,
  PhoneCall,
  FolderKanban,
  Users,
  Receipt,
  UserPlus,
  TrendingUp,
  Palette,
  Search,
  Menu,
  X,
  ChevronRight,
  Lock,
} from 'lucide-react';
import { useWorkspace } from '../context/WorkspaceContext';
import type { Route } from '../lib/router';
import { cn } from '../lib/cn';
import { Alert, Tabs } from './ui';
import type { ModuleKey } from './ui/StatusTag';
import { CommandPalette } from './CommandPalette';

interface AppShellProps {
  route: Route;
  onNavigate: (route: Route) => void;
  children: ReactNode;
}

const ALL_MODULES: Array<{
  key: ModuleKey;
  label: string;
  icon: ReactNode;
}> = [
  { key: 'projects', label: 'Projects', icon: <FolderKanban className="h-4 w-4 shrink-0" aria-hidden="true" /> },
  { key: 'clients', label: 'Clients', icon: <Users className="h-4 w-4 shrink-0" aria-hidden="true" /> },
  { key: 'finance', label: 'Finance', icon: <Receipt className="h-4 w-4 shrink-0" aria-hidden="true" /> },
  { key: 'hiring', label: 'Hiring', icon: <UserPlus className="h-4 w-4 shrink-0" aria-hidden="true" /> },
  { key: 'sales', label: 'Sales', icon: <TrendingUp className="h-4 w-4 shrink-0" aria-hidden="true" /> },
];

export function AppShell({ route, onNavigate, children }: AppShellProps) {
  const {
    role,
    roleId,
    setRoleId,
    canAccess,
    waitingCounts,
    getClientById,
    notice,
    dismissNotice,
  } = useWorkspace();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  // Cmd/Ctrl+K global search shortcut
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Auto-dismiss transient toast notice after 5s
  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(dismissNotice, 5000);
    return () => window.clearTimeout(timer);
  }, [notice, dismissNotice]);

  // If user switches to Editor role while on a hidden module, redirect smoothly to Home
  useEffect(() => {
    if (
      (route.name === 'finance' || route.name === 'hiring' || route.name === 'sales') &&
      !canAccess(route.name)
    ) {
      onNavigate({ name: 'home' });
    }
  }, [canAccess, onNavigate, route.name]);

  const visibleModules = ALL_MODULES.filter((m) => canAccess(m.key));
  const hiddenCount = ALL_MODULES.length - visibleModules.length;

  function go(next: Route) {
    onNavigate(next);
    setMobileOpen(false);
  }

  const breadcrumbs: Array<{ label: string; route?: Route }> = [{ label: 'Commons', route: { name: 'home' } }];
  if (route.name === 'home') {
    breadcrumbs.push({ label: 'Home' });
  } else if (route.name === 'client-call') {
    const client = getClientById(route.clientId);
    breadcrumbs.push({ label: 'Clients', route: { name: 'clients' } });
    breadcrumbs.push({ label: client?.name ?? route.clientId });
    breadcrumbs.push({ label: 'Call brief' });
  } else if (route.name === 'design-system') {
    breadcrumbs.push({ label: 'Design System' });
  } else {
    const mod = ALL_MODULES.find((m) => m.key === route.name);
    breadcrumbs.push({ label: mod?.label ?? route.name });
  }

  const sidebarContent = (
    <div className="flex h-full flex-col bg-sidebar border-r border-border">
      {/* Brand Header */}
      <div className="flex h-[52px] items-center justify-between px-4 border-b border-border/80">
        <button
          type="button"
          onClick={() => go({ name: 'home' })}
          className="flex items-center gap-2.5 text-left rounded-[var(--radius-xs)] focus-visible:outline-offset-4"
        >
          <svg
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
            className="shrink-0"
          >
            <rect x="2" y="2" width="20" height="20" rx="5" fill="#1D4F45" />
            <rect x="6" y="6" width="5" height="5" rx="1" fill="#F6F6F3" />
            <rect x="13" y="6" width="5" height="5" rx="1" fill="#B7CEC7" />
            <rect x="6" y="13" width="12" height="5" rx="1" fill="#F6F6F3" />
          </svg>
          <div className="leading-none">
            <p className="text-[14px] font-semibold tracking-[-0.015em] text-ink">Commons</p>
            <p className="mt-0.5 text-[11px] text-ink-muted">Northbeam Studio</p>
          </div>
        </button>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          aria-label="Close navigation menu"
          className="lg:hidden rounded-[var(--radius-xs)] p-1 text-ink-secondary hover:bg-hover hover:text-ink"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      {/* Quick Search */}
      <div className="px-3 pt-3 pb-2">
        <button
          type="button"
          onClick={() => {
            setMobileOpen(false);
            setSearchOpen(true);
          }}
          className="flex h-8 w-full items-center justify-between gap-2 rounded-[var(--radius-sm)] border border-border bg-surface/90 px-2.5 text-[13px] text-ink-muted transition-colors hover:border-border-strong hover:text-ink-secondary"
        >
          <span className="inline-flex items-center gap-2 truncate">
            <Search className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Search apps…</span>
          </span>
          <kbd className="font-mono text-[10.5px] rounded-[3px] border border-border bg-subtle px-1 py-px text-ink-muted">
            ⌘K
          </kbd>
        </button>
      </div>

      {/* Nav Scroll Area */}
      <nav aria-label="Workspace navigation" className="flex-1 overflow-y-auto px-3 py-2 space-y-5">
        {/* Daily Focus */}
        <div>
          <ul role="list" className="space-y-0.5">
            <li>
              <NavItem
                active={route.name === 'home'}
                icon={<Home className="h-4 w-4 shrink-0" aria-hidden="true" />}
                label="Home"
                badge={waitingCounts.us > 0 ? waitingCounts.us : undefined}
                badgeTone="waiting-us"
                onClick={() => go({ name: 'home' })}
              />
            </li>
            <li>
              <NavItem
                active={route.name === 'client-call' && route.clientId === 'harborline'}
                icon={<PhoneCall className="h-4 w-4 shrink-0" aria-hidden="true" />}
                label="Next call · Harborline"
                trailingText="10m"
                onClick={() => go({ name: 'client-call', clientId: 'harborline' })}
              />
            </li>
          </ul>
        </div>

        {/* Apps (filtered by role!) */}
        <div>
          <div className="mb-1.5 flex items-center justify-between px-2">
            <p className="text-[11.5px] font-medium text-ink-muted">Apps</p>
            <span className="tabular-nums text-[11px] text-ink-muted">
              {visibleModules.length} of 5
            </span>
          </div>
          <ul role="list" className="space-y-0.5">
            {visibleModules.map((mod) => {
              const isActive =
                route.name === mod.key ||
                (mod.key === 'clients' &&
                  route.name === 'client-call' &&
                  route.clientId !== 'harborline');
              const count = waitingCounts.byModule[mod.key];
              return (
                <li key={mod.key}>
                  <NavItem
                    active={isActive}
                    icon={mod.icon}
                    label={mod.label}
                    badge={mod.key === 'clients' ? undefined : count > 0 ? count : undefined}
                    onClick={() => go({ name: mod.key })}
                  />
                </li>
              );
            })}
          </ul>

          {hiddenCount > 0 && (
            <div className="mt-2.5 rounded-[var(--radius-sm)] border border-border bg-canvas/70 px-2.5 py-2 text-[11.5px] leading-[1.4] text-ink-secondary">
              <div className="flex items-start gap-1.5">
                <Lock className="mt-0.5 h-3 w-3 shrink-0 text-ink-muted" aria-hidden="true" />
                <span>
                  {hiddenCount} apps hidden for Editor view (Finance, Hiring, Sales).
                </span>
              </div>
            </div>
          )}
        </div>

        {/* System */}
        <div>
          <div className="mb-1.5 px-2">
            <p className="text-[11.5px] font-medium text-ink-muted">System</p>
          </div>
          <ul role="list" className="space-y-0.5">
            <li>
              <NavItem
                active={route.name === 'design-system'}
                icon={<Palette className="h-4 w-4 shrink-0" aria-hidden="true" />}
                label="Design System"
                onClick={() => go({ name: 'design-system' })}
              />
            </li>
          </ul>
        </div>
      </nav>

      {/* Mobile role switcher inside drawer */}
      <div className="border-t border-border px-3 py-2.5 md:hidden">
        <p className="mb-1.5 text-[11px] font-medium text-ink-muted">Preview role view</p>
        <Tabs
          variant="segmented"
          ariaLabel="Preview role view in menu"
          value={roleId}
          onChange={setRoleId}
          items={[
            { id: 'full', label: 'All 5 apps' },
            { id: 'editor', label: 'Editor · 2' },
          ]}
          className="w-full justify-between"
        />
      </div>

      {/* Footer Profile */}
      <div className="border-t border-border p-3">
        <button
          type="button"
          onClick={() => setRoleId(roleId === 'full' ? 'editor' : 'full')}
          className="flex w-full items-center gap-2.5 rounded-[var(--radius-sm)] px-2 py-1.5 text-left transition-colors hover:bg-hover"
          title="Switch between Full workspace (5 apps) and Editor (2 apps)"
        >
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-accent text-[11.5px] font-semibold text-white">
            {role.personInitials}
          </span>
          <div className="min-w-0 flex-1 leading-tight">
            <p className="truncate text-[13px] font-medium text-ink">{role.personName}</p>
            <p className="truncate text-[11px] text-ink-muted">{role.personTitle}</p>
          </div>
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-canvas text-ink">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block lg:w-[244px] lg:shrink-0 lg:sticky lg:top-0 lg:h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-ink/30 backdrop-blur-[1px]"
            aria-hidden="true"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 w-[272px] max-w-[85vw] h-full shadow-[var(--shadow-popover)]">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 flex h-[52px] items-center justify-between gap-3 border-b border-border bg-canvas/95 px-4 sm:px-6 backdrop-blur-sm">
          <div className="flex min-w-0 items-center gap-2.5">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden rounded-[var(--radius-sm)] border border-border bg-surface p-1.5 text-ink-secondary hover:bg-subtle hover:text-ink"
            >
              <Menu className="h-4 w-4" aria-hidden="true" />
            </button>

            <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-1.5 text-[13px]">
              {breadcrumbs.map((crumb, i) => {
                const isLast = i === breadcrumbs.length - 1;
                return (
                  <span key={`${crumb.label}-${i}`} className="flex min-w-0 items-center gap-1.5">
                    {i > 0 && (
                      <ChevronRight className="h-3.5 w-3.5 shrink-0 text-ink-muted" aria-hidden="true" />
                    )}
                    {crumb.route && !isLast ? (
                      <button
                        type="button"
                        onClick={() => go(crumb.route!)}
                        className="truncate text-ink-secondary hover:text-ink transition-colors"
                      >
                        {crumb.label}
                      </button>
                    ) : (
                      <span
                        className={cn(
                          'truncate',
                          isLast ? 'font-medium text-ink' : 'text-ink-secondary'
                        )}
                      >
                        {crumb.label}
                      </span>
                    )}
                  </span>
                );
              })}
            </nav>
          </div>

          <div className="hidden md:flex items-center gap-2.5 shrink-0">
            <span className="text-[12px] text-ink-muted whitespace-nowrap">Role view:</span>
            <Tabs
              variant="segmented"
              ariaLabel="Switch workspace role view"
              value={roleId}
              onChange={setRoleId}
              items={[
                { id: 'full', label: 'All 5 apps' },
                { id: 'editor', label: 'Editor · 2' },
              ]}
            />
          </div>
        </header>

        {/* Optional Transient Alert Notice */}
        {notice && (
          <div className="mx-auto w-full max-w-[1200px] px-4 sm:px-6 pt-3">
            <Alert tone={notice.tone} onDismiss={dismissNotice}>
              {notice.message}
            </Alert>
          </div>
        )}

        {/* Screen Content */}
        <main className="mx-auto w-full max-w-[1200px] flex-1 px-4 sm:px-6 py-5 sm:py-6">
          {children}
        </main>
      </div>

      <CommandPalette open={searchOpen} onClose={() => setSearchOpen(false)} onNavigate={go} />
    </div>
  );
}

function NavItem({
  active,
  icon,
  label,
  badge,
  badgeTone = 'neutral',
  trailingText,
  onClick,
}: {
  active: boolean;
  icon: ReactNode;
  label: string;
  badge?: number;
  badgeTone?: 'waiting-us' | 'neutral';
  trailingText?: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-current={active ? 'page' : undefined}
      className={cn(
        'flex w-full items-center justify-between gap-2 rounded-[var(--radius-sm)] px-2.5 py-1.5 text-[13.5px] transition-colors duration-150 ease-out',
        active
          ? 'bg-surface font-medium text-ink shadow-[var(--shadow-xs)] border border-border'
          : 'text-ink-secondary hover:bg-hover hover:text-ink border border-transparent'
      )}
    >
      <span className="flex min-w-0 items-center gap-2.5">
        <span className={cn(active ? 'text-accent' : 'text-ink-muted')}>{icon}</span>
        <span className="truncate">{label}</span>
      </span>
      {typeof badge === 'number' && (
        <span
          className={cn(
            'tabular-nums rounded-full px-1.5 py-px text-[11px] font-medium leading-[1.35]',
            badgeTone === 'waiting-us'
              ? 'bg-us-bg text-us border border-us-border'
              : 'bg-hover text-ink-secondary'
          )}
        >
          {badge}
        </span>
      )}
      {trailingText && (
        <span className="tabular-nums rounded-[var(--radius-xs)] bg-accent-soft border border-accent-border px-1.5 py-px text-[11px] font-medium text-accent leading-[1.35]">
          {trailingText}
        </span>
      )}
    </button>
  );
}

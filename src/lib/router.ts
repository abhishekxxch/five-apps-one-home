import { useCallback, useEffect, useState } from 'react';

export type Route =
  | { name: 'home' }
  | { name: 'client-call'; clientId: string }
  | { name: 'projects' }
  | { name: 'clients' }
  | { name: 'finance' }
  | { name: 'hiring' }
  | { name: 'sales' }
  | { name: 'design-system' };

export function parseHash(hash: string): Route {
  const cleaned = hash.replace(/^#\/?/, '').trim();
  if (!cleaned || cleaned === 'home') return { name: 'home' };

  const parts = cleaned.split('/').filter(Boolean);
  if (parts[0] === 'clients' && parts[1]) {
    return { name: 'client-call', clientId: decodeURIComponent(parts[1]) };
  }
  if (parts[0] === 'projects') return { name: 'projects' };
  if (parts[0] === 'clients') return { name: 'clients' };
  if (parts[0] === 'finance') return { name: 'finance' };
  if (parts[0] === 'hiring') return { name: 'hiring' };
  if (parts[0] === 'sales') return { name: 'sales' };
  if (parts[0] === 'design-system') return { name: 'design-system' };

  return { name: 'home' };
}

export function routeToHash(route: Route): string {
  switch (route.name) {
    case 'home':
      return '#/';
    case 'client-call':
      return `#/clients/${encodeURIComponent(route.clientId)}`;
    case 'projects':
      return '#/projects';
    case 'clients':
      return '#/clients';
    case 'finance':
      return '#/finance';
    case 'hiring':
      return '#/hiring';
    case 'sales':
      return '#/sales';
    case 'design-system':
      return '#/design-system';
  }
}

export function useHashRoute() {
  const [route, setRoute] = useState<Route>(() => parseHash(window.location.hash));

  useEffect(() => {
    const onHashChange = () => {
      setRoute(parseHash(window.location.hash));
      window.scrollTo({ top: 0, behavior: 'auto' });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigate = useCallback((next: Route) => {
    const nextHash = routeToHash(next);
    if (window.location.hash !== nextHash) {
      window.location.hash = nextHash;
    } else {
      setRoute(next);
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, []);

  return { route, navigate };
}

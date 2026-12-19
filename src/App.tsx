import { AppShell } from './components/AppShell';
import { WorkspaceProvider } from './context/WorkspaceContext';
import { useHashRoute } from './lib/router';
import { HomePage } from './pages/HomePage';
import { ClientCallPage } from './pages/ClientCallPage';
import { DesignSystemPage } from './pages/DesignSystemPage';
import { ProjectsPage } from './pages/ProjectsPage';
import { ClientsPage } from './pages/ClientsPage';
import { FinancePage } from './pages/FinancePage';
import { HiringPage } from './pages/HiringPage';
import { SalesPage } from './pages/SalesPage';

function WorkspaceApp() {
  const { route, navigate } = useHashRoute();

  let page;
  switch (route.name) {
    case 'home':
      page = <HomePage onNavigate={navigate} />;
      break;
    case 'client-call':
      page = <ClientCallPage clientId={route.clientId} onNavigate={navigate} />;
      break;
    case 'projects':
      page = <ProjectsPage onNavigate={navigate} />;
      break;
    case 'clients':
      page = <ClientsPage onNavigate={navigate} />;
      break;
    case 'finance':
      page = <FinancePage onNavigate={navigate} />;
      break;
    case 'hiring':
      page = <HiringPage onNavigate={navigate} />;
      break;
    case 'sales':
      page = <SalesPage onNavigate={navigate} />;
      break;
    case 'design-system':
      page = <DesignSystemPage />;
      break;
  }

  return (
    <AppShell route={route} onNavigate={navigate}>
      {page}
    </AppShell>
  );
}

export function App() {
  return (
    <WorkspaceProvider>
      <WorkspaceApp />
    </WorkspaceProvider>
  );
}

export default App;

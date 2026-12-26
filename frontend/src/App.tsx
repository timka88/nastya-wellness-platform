import { PlatformProvider, usePlatform } from './context/PlatformContext';
import { Header } from './components/layout/Header';
import { SiteView } from './components/site/SiteView';
import { CabinetView } from './components/cabinet/CabinetView';
import { CrmView } from './components/crm/CrmView';
import { ActionDrawer } from './components/shared/ActionDrawer';
import { ToastStack } from './components/shared/ToastStack';

function PlatformShell() {
  const { mode } = usePlatform();

  return (
    <div className="min-h-screen flex flex-col bg-ground text-ink">
      <Header />
      {mode === 'site' && <SiteView />}
      {mode === 'cabinet' && <CabinetView />}
      {mode === 'crm' && <CrmView />}
      <ActionDrawer />
      <ToastStack />
    </div>
  );
}

export default function App() {
  return (
    <PlatformProvider>
      <PlatformShell />
    </PlatformProvider>
  );
}

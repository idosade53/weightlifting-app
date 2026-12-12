import { useEffect, useState } from 'react';
import { AppStateProvider, useApp } from './state';
import { ProgramList } from './screens/ProgramList';
import { ProgramDetail } from './screens/ProgramDetail';
import { Onboarding } from './screens/Onboarding';
import { Today } from './screens/Today';
import { Session } from './screens/Session';
import { Summary } from './screens/Summary';
import { Maxes } from './screens/Maxes';
import { Settings } from './screens/Settings';
import { TabBar } from './components/TabBar';
import { UpdateBanner } from './components/UpdateBanner';

function useHashRoute(): string {
  const [hash, setHash] = useState(() => window.location.hash);
  useEffect(() => {
    const on = () => setHash(window.location.hash);
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  return hash;
}

function Screen({ hash }: { hash: string }) {
  const { loaded, content, settings, maxes } = useApp();
  if (!loaded) return null;

  const programId = /^#\/program\/([a-z0-9_]+)/.exec(hash)?.[1];
  if (programId) {
    const p = content.programs.get(programId);
    if (p) return <ProgramDetail content={content} program={p} />;
  }
  if (hash.startsWith('#/programs')) return <ProgramList content={content} />;
  if (!settings || Object.keys(maxes).length === 0) return <Onboarding />;
  if (hash.startsWith('#/session')) return <Session />;
  const summaryId = /^#\/summary\/(.+)$/.exec(hash)?.[1];
  if (summaryId) return <Summary id={decodeURIComponent(summaryId)} />;
  if (hash.startsWith('#/maxes')) return <Maxes />;
  if (hash.startsWith('#/settings')) return <Settings />;
  return <Today />;
}

function Shell({ showUpdateBanner }: { showUpdateBanner: boolean }) {
  const hash = useHashRoute();
  const { loaded, settings, maxes } = useApp();
  const onboarded = loaded && !!settings && Object.keys(maxes).length > 0;
  const inSession = hash.startsWith('#/session');
  const route = hash.replace(/\?.*$/, '');

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [route]);

  return (
    <div className="app">
      <main className="screen">
        <Screen hash={hash} />
      </main>
      {onboarded && !inSession && <TabBar hash={hash} />}
      {showUpdateBanner && <UpdateBanner />}
    </div>
  );
}

export function App({ showUpdateBanner = true, now }: { showUpdateBanner?: boolean; now?: () => Date }) {
  return (
    <AppStateProvider now={now}>
      <Shell showUpdateBanner={showUpdateBanner} />
    </AppStateProvider>
  );
}

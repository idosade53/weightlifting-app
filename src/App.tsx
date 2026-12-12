import { useEffect, useMemo, useState } from 'react';
import { ContentIndex, bundledContent } from './content';
import { ProgramList } from './screens/ProgramList';
import { ProgramDetail } from './screens/ProgramDetail';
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

export function App({ showUpdateBanner = true }: { showUpdateBanner?: boolean }) {
  const content = useMemo(() => new ContentIndex(bundledContent), []);
  const hash = useHashRoute();
  const programId = /^#\/program\/([a-z0-9_]+)/.exec(hash)?.[1];
  const program = programId ? content.programs.get(programId) : undefined;

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [programId]);

  return (
    <div className="app">
      <main className="screen">
        {program ? <ProgramDetail content={content} program={program} /> : <ProgramList content={content} />}
      </main>
      <footer className="footer">
        Workouts {content.db.content_version} · app {__APP_VERSION__}
      </footer>
      {showUpdateBanner && <UpdateBanner />}
    </div>
  );
}

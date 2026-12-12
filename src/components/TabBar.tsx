const TABS = [
  { href: '#/', name: 'Today', match: (h: string) => h === '' || h === '#/' || h.startsWith('#/session') || h.startsWith('#/summary') },
  { href: '#/maxes', name: 'Maxes', match: (h: string) => h.startsWith('#/maxes') },
  { href: '#/programs', name: 'Programs', match: (h: string) => h.startsWith('#/program') },
  { href: '#/settings', name: 'Settings', match: (h: string) => h.startsWith('#/settings') },
];

export function TabBar({ hash }: { hash: string }) {
  return (
    <nav className="tabs" aria-label="Main">
      {TABS.map((t) => {
        const on = t.match(hash);
        return (
          <a key={t.href} href={t.href} className={on ? 'tab on' : 'tab'} aria-current={on ? 'page' : undefined}>
            {t.name}
          </a>
        );
      })}
    </nav>
  );
}

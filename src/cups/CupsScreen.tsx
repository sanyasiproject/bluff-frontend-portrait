// The cups screens, outside rooms: my cups, the create wizard and one cup's page, as the nav store says;
// over them "Reconnecting…" while offline and the "Ping me" offer once I'm in a cup
import type { ReactNode } from 'react';
import type { CupView } from '../types';
import { OfflineBar } from './bits';
import { CreateCup } from './CreateCup';
import { CupPingCard } from './CupAlerts';
import { CupHub } from './CupHub';
import { CupsHome } from './CupsHome';
import { useCupMe } from './kit';
import { primeCup, useCupView, useMyCups } from './live';
import { closeCups, openCreate, openCup, openCups, useCupNav } from './nav';
import type { CupsSource } from './source';
import '../styles/cups.css';

/** "🔔 Ping me when my match is ready" once I'm in a cup that isn't over (this cup's page, or my list) */
function PingOffer({ source, code }: { source: CupsSource; code: string | null }) {
  const me = useCupMe();
  // the page's own stores: no extra requests
  const { cup } = useCupView(source, code);
  const { data } = useMyCups(code ? null : source);
  const open = (status: string) => status === 'lobby' || status === 'running';
  const inOne = code
    ? !!cup && open(cup.status) && cup.entrants.some((e) => e.id === me?.id && !e.left)
    : (data?.cups ?? []).some((c) => c.mine !== null && open(c.status));
  return inOne ? <CupPingCard className="floating" /> : null;
}

export function CupsScreen({ source }: { source: CupsSource }) {
  const nav = useCupNav();
  // a cup made, joined or edited: its page, with the view already in hand
  const done = (cup: CupView) => {
    primeCup(source, cup);
    openCup(cup.code);
  };
  let page: ReactNode;
  if (nav.page === 'create')
    page = (
      <CreateCup
        source={source}
        initial={nav.initial ?? undefined}
        editCode={nav.editCode ?? undefined}
        onDone={done}
        onCancel={() => (nav.editCode ? openCup(nav.editCode) : openCups())}
      />
    );
  else if (nav.page === 'cup' && nav.code)
    page = <CupHub key={nav.code} source={source} code={nav.code} onBack={openCups} onEdit={(cup) => openCreate(cup.settings, cup.code)} onCopy={(cup) => openCreate(cup.settings)} />;
  else page = <CupsHome source={source} onOpen={openCup} onCreate={() => openCreate()} onClose={closeCups} />;
  return (
    <>
      {page}
      <OfflineBar />
      {nav.page !== 'create' && <PingOffer source={source} code={nav.page === 'cup' ? nav.code : null} />}
    </>
  );
}

// Dev only (?cupsPreview=trophies): the four named cups in every tier side by side; &shelf=1: the profile shelf, its compact form and the Home strip
// &shelf=1&pins=1: my shelf with 📌 pins and the trophy case (&fail=1: saving fails); &sheet=1 / &profile=1: the app's player sheet / my profile
import { useState } from 'react';
import { CUP_KINDS, CUP_TIERS, cupShelfKey, type FeaturedCup } from '../types';
import { TrophyStrip } from './create/HomeCards';
import { cupKindName } from './engine';
import { MY_TROPHIES } from './fixtures';
import { CupFullPage, CupPreviewCase } from './kit';
import { closeCups } from './nav';
import { tierChip } from './shelf';
import { Trophy } from './Trophy';
import { TrophyCase } from './TrophyCase';
import { TrophyShelf } from './TrophyShelf';
import '../styles/cups-create.css';

const q = new URLSearchParams(location.search);

/** my pins: Legend Knockout and Gold League */
const PINS: FeaturedCup[] = [
  { kind: 'knockout', teams: false, tier: 'legend' },
  { kind: 'league', teams: false, tier: 'gold' },
];

/** my shelf with pins that save in memory, and the trophy case they make */
function PinsPreview() {
  const [pins, setPins] = useState<string[]>(PINS.map((c) => cupShelfKey(c.kind, c.teams)));
  const featured: FeaturedCup[] = pins.map((k) => {
    const [kind, side] = k.split(':');
    return { kind: kind as FeaturedCup['kind'], teams: side === 'team', tier: 'gold' };
  });
  const save = async (keys: string[]) => {
    await new Promise((r) => setTimeout(r, 300));
    if (q.has('fail')) throw new Error('No connection to the server, try again');
    setPins(keys);
  };
  return (
    <CupFullPage title="Trophy shelf" onBack={() => closeCups()} className="cup-trp-page">
      <TrophyCase featured={featured} trophies={MY_TROPHIES} kinds={{ knockout: 4, tables: 1, league: 2 }} className="panel" />
      <TrophyShelf trophies={MY_TROPHIES} won={9} played={15} kinds={{ knockout: 4, tables: 1, league: 2 }} className="panel" pins={pins} onPins={save} />
    </CupFullPage>
  );
}

export function TrophyPreview() {
  if (q.has('sheet') || q.has('profile')) return <CupPreviewCase screen={q.has('sheet') ? 'sheet' : 'profile'} fail={q.has('fail')} />;
  if (q.has('shelf') && q.has('pins')) return <PinsPreview />;
  if (q.has('shelf')) {
    return (
      <CupFullPage title="Trophy shelf" onBack={() => closeCups()} className="cup-trp-page">
        <TrophyShelf trophies={MY_TROPHIES} won={9} played={15} kinds={{ knockout: 4, tables: 1, league: 2 }} className="panel" />
        <TrophyShelf trophies={MY_TROPHIES.slice(0, 3)} won={3} played={5} compact className="panel" />
        <TrophyStrip trophies={MY_TROPHIES} />
      </CupFullPage>
    );
  }
  const size = Number(q.get('size')) || 64;
  return (
    <CupFullPage title="Named cups" onBack={() => closeCups()} className="cup-trp-page">
      <div className="cup-trp-grid" role="table" aria-label="Named cups by tier">
        <span className="cup-trp-corner" />
        {CUP_TIERS.map((t) => (
          <b key={t} className={`cup-tier-chip tier-${t}`}>
            {tierChip(t)}
          </b>
        ))}
        {CUP_KINDS.map((k) => [
          <b key={k} className="cup-trp-kind">
            {cupKindName(k, false)}
          </b>,
          ...CUP_TIERS.map((t) => (
            <span key={`${k}-${t}`} className="cup-trp-cell">
              <Trophy kind={k} tier={t} size={size} title={`${t} ${k}`} />
            </span>
          )),
        ])}
      </div>
    </CupFullPage>
  );
}

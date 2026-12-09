// Dev only (?cupsPreview=trophies): the four named cups in every tier side by side; &shelf=1: the profile shelf, its compact form and the Home strip
import { CUP_KINDS, CUP_TIERS } from '../types';
import { TrophyStrip } from './create/HomeCards';
import { cupKindName } from './engine';
import { MY_TROPHIES } from './fixtures';
import { CupFullPage } from './kit';
import { closeCups } from './nav';
import { tierChip } from './shelf';
import { Trophy } from './Trophy';
import { TrophyShelf } from './TrophyShelf';
import '../styles/cups-create.css';

const q = new URLSearchParams(location.search);

export function TrophyPreview() {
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

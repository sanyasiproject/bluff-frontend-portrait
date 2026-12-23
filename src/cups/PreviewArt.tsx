// Dev only (?cupsPreview=art): every trophy, format picture and small piece of the cups screens on one page
import { useState } from 'react';
import { CUP_TROPHIES, type CupFormat, type CupPlayoff } from '../types';
import { Countdown, EmptyArt, GameBadge, Loading, Section, Seg, SideAvatars, SideChip, StatusPill, Stepper, type CupPillKind } from './bits';
import { CupRoomChip } from './CupRoomChip';
import { DONE, KO, ME, MY_TROPHIES, matchRoom } from './fixtures';
import { FormatArt, PlayoffArt } from './FormatArt';
import { CupFullPage, cupToast } from './kit';
import { closeCups } from './nav';
import { Trophy } from './Trophy';
import { TrophyShelf } from './TrophyShelf';

const SIZES = [20, 32, 48, 72, 120, 200];
const FORMATS: CupFormat[] = ['open', 'knockout', 'league', 'groups'];
const PLAYOFFS: CupPlayoff[] = ['final', 'ladder3', 'semis4', 'ipl4', 'table3', 'table4', 'none'];
const PILLS: CupPillKind[] = ['live', 'ready', 'done', 'waiting', 'out', 'champion', 'lobby', 'bye'];

export function PreviewArt() {
  const [teams, setTeams] = useState<'solo' | 'teams'>('solo');
  const [n, setN] = useState(8);
  const link = matchRoom('teams').cupMatch!;
  return (
    <CupFullPage title="Cups art" onBack={() => closeCups()} className="cup-art-page">
      <Section title="Trophies" icon="🏆" hint="gold · silver · diamond · kalash, 20 to 200 px; glow and shine on the big ones">
        {CUP_TROPHIES.map((t) => (
          <div key={t.id} className="cup-art-row">
            {SIZES.map((s) => (
              <Trophy key={s} look={t.id} size={s} glow={s >= 72} shine={s >= 120} title={`${t.name} ${s}`} />
            ))}
          </div>
        ))}
      </Section>
      <Section title="Formats" icon="🧩">
        <div className="cup-art-grid">
          {FORMATS.map((f) => (
            <figure key={f}>
              <FormatArt format={f} />
              <figcaption>{f}</figcaption>
            </figure>
          ))}
        </div>
      </Section>
      <Section title="Playoffs" icon="🎯">
        <div className="cup-art-grid small">
          {PLAYOFFS.map((p) => (
            <figure key={p}>
              <PlayoffArt playoff={p} />
              <figcaption>{p}</figcaption>
            </figure>
          ))}
        </div>
        <div className="cup-art-grid">
          {PLAYOFFS.map((p) => (
            <figure key={p}>
              <FormatArt format="league" playoff={p} />
              <figcaption>league · {p}</figcaption>
            </figure>
          ))}
        </div>
      </Section>
      <Section title="Sides" icon="👥">
        <div className="cup-art-col">
          <SideChip cup={KO} side={ME.id} meId={ME.id} score={1} />
          <SideChip cup={KO} side="u-priya" meId={ME.id} win score={2} />
          <SideChip cup={KO} side="u-zoya" meId={ME.id} out />
          <SideChip cup={KO} side={null} placeholder="Winner of Semi-final 1" />
          <SideChip cup={DONE} side="t2" meId={ME.id} win size="md" score="2" />
          <SideChip cup={DONE} side="t1" meId={ME.id} size="md" score="1" />
          <div className="cup-art-row">
            <SideAvatars cup={KO} side="u-priya" size="xl" />
            <SideAvatars cup={DONE} side="t3" size="lg" />
            <SideAvatars cup={KO} side={null} size="lg" />
          </div>
        </div>
      </Section>
      <Section title="Games and status" icon="🎮">
        <div className="cup-art-row">
          <GameBadge game="ludo" size="xs" />
          <GameBadge game="carrom" size="sm" />
          <GameBadge game="chess" />
          <GameBadge game="snakes" size="lg" />
          <GameBadge game={null} />
        </div>
        <div className="cup-art-row">
          {PILLS.map((p) => (
            <StatusPill key={p} status={p} />
          ))}
        </div>
        <div className="cup-art-row">
          <Countdown to={Date.now() + 4 * 60_000} label="to turn up" />
          <Countdown to={Date.now() + 25_000} />
          <Countdown to={Date.now() + 3 * 60_000} from={Date.now() - 2 * 60_000} ring label="to turn up" />
          <Countdown to={Date.now() + 20_000} ring size={64} />
        </div>
      </Section>
      <Section title="Choices" icon="🎛️" action={<StatusPill status="lobby" text="NEW" />}>
        <Seg value={teams} onChange={setTeams} label="Players" options={[{ value: 'solo', label: 'Solo', icon: '🙋' }, { value: 'teams', label: 'Teams of 2', icon: '👯', hint: 'real 2v2' }]} />
        <Stepper value={n} min={3} max={16} onChange={setN} format={(v) => `${v} players`} label="Players" />
      </Section>
      <Section title="Room chip and shelf" icon="🪑">
        <CupRoomChip link={link} />
        <TrophyShelf trophies={MY_TROPHIES} won={3} played={7} />
        <TrophyShelf trophies={MY_TROPHIES.slice(0, 2)} won={2} played={4} compact />
      </Section>
      <Section title="Empty and waiting" icon="🫙">
        <div className="cup-art-grid">
          <EmptyArt title="No cups yet" line="Make one and invite your friends">
            <button className="btn primary" onClick={() => cupToast('Create a cup')}>
              Create a cup
            </button>
          </EmptyArt>
          <EmptyArt art="trophies" title="No cups won yet" line="Win a cup to put its trophy here" />
          <EmptyArt art="list" title="No matches yet" line="They show once the cup starts" />
        </div>
        <Loading text="Opening the cup…" />
      </Section>
    </CupFullPage>
  );
}

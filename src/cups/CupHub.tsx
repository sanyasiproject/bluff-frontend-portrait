// One cup's page: the header (back · trophy · name · code chip · ⋯), then the lobby, the running cup or the champion; a bad code says so
import { useEffect, useState } from 'react';
import { cx } from '../lib/cards';
import type { CupView } from '../types';
import { devCode, devCup, devMe } from './hub/dev';
import { Done } from './hub/Done';
import { Live } from './hub/Live';
import { Lobby } from './hub/Lobby';
import { OpenHub } from './hub/OpenHub';
import { CodeChip, firstDialog, HubDialogs, HubMenu, type HubDialog } from './hub/Menu';
import { HubLoading, NotFound } from './hub/NotFound';
import { meInCup, type HubViewProps } from './hub/util';
import { CupFullPage, useCupMe, useCupOnline } from './kit';
import { joinCup, useCupView } from './live';
import { takeJoin } from './nav';
import type { CupsSource } from './source';
import { Trophy } from './Trophy';
import { cupArt } from './trophyArt';
import { CupVoiceButtons } from './voice/CupVoiceButtons';
import { useCupVoicePage } from './voice/follow';
import '../styles/cups-hub.css';

export interface CupHubProps {
  source: CupsSource;
  code: string;
  onBack: () => void;
  /** host, lobby: edit the rules in the create wizard */
  onEdit: (cup: CupView) => void;
  /** host, over: the wizard with this cup's rules (an open cup needs new times) */
  onCopy?: (cup: CupView) => void;
}

export function CupHub({ source, code, onBack, onEdit, onCopy }: CupHubProps) {
  const { cup: seen, error, reload } = useCupView(source, devCode(code));
  const cup = devCup(seen);
  const me = devMe(useCupMe(), cup);
  const online = useCupOnline();
  const [dialog, setDialog] = useState<HubDialog>(firstDialog);
  // the cup's voice follows its page (ended cups: none)
  useCupVoicePage(cup && cup.status !== 'ended' ? cup.id : null);
  // Join was tapped on the link's page, before the account: in, without another tap
  useEffect(() => {
    if (cup && me && takeJoin(code) && !meInCup(cup, me.id).member) void joinCup(source, code);
  }, [cup?.id, me?.id]);
  if (!cup)
    return (
      <CupFullPage title="Cup" onBack={onBack} className="cups-split cup-hub is-loading">
        {error ? <NotFound code={code} error={error} onBack={onBack} onRetry={reload} /> : <HubLoading />}
      </CupFullPage>
    );
  const mine = meInCup(cup, me?.id);
  const props: HubViewProps = { cup, me, mine, source, offline: !online };
  const title = (
    <>
      <Trophy {...cupArt(cup)} size={30} className={cx(cup.status === 'ended' && 'is-grey')} />
      <span className="cup-hub-name" data-no-translate>
        {cup.settings.name}
      </span>
    </>
  );
  const actions = (
    <>
      {cup.status !== 'ended' && <CupVoiceButtons cupId={cup.id} />}
      <CodeChip cup={cup} />
      <HubMenu cup={cup} mine={mine} onEdit={onEdit} onDialog={setDialog} />
    </>
  );
  return (
    <CupFullPage title={title} onBack={onBack} actions={actions} className={cx('cups-split cup-hub', `is-${cup.status}`, !online && 'is-offline')}>
      <p className="cup-hub-line" data-no-translate>
        {cup.settings.name}
      </p>
      {cup.status === 'lobby' ? <Lobby {...props} onEdit={onEdit} /> : cup.status !== 'running' ? <Done {...props} onCopy={() => onCopy?.(cup)} /> : cup.settings.format === 'open' ? <OpenHub {...props} /> : <Live {...props} />}
      <HubDialogs cup={cup} mine={mine} source={source} dialog={dialog} onClose={() => setDialog(null)} onLeft={onBack} />
    </CupFullPage>
  );
}

import { gameOpt, type GameConfig } from '../../types';
import { KhotaRulesBody } from './rulesBody';
import '../../styles/khotasikka-parts.css';
import '../../styles/khotasikka-rules.css';

/** Khota Sikka's rules: four little pictures, then short sections; lobby, Rules page and How to play sheet */
export function KhotaSikkaRules({ config }: { config?: GameConfig }) {
  return <KhotaRulesBody expert={config && config.game === 'khotasikka' ? gameOpt<string>(config, 'expert') : undefined} />;
}

// The rules sheet's drawn steps: one small board per step with a caption, numbered in play order
import '../../styles/nava-rules.css';
import { NavaDefs } from './NavaArt';
import { PicDefs, rulePics } from './NavaPics';

export function NavaHowTo({ flying }: { flying: boolean }) {
  return (
    <div className="nv-howto-box">
      <NavaDefs />
      <PicDefs />
      <ol className="nv-howto">
        {rulePics(flying).map((r, i) => (
          <li key={r.key} className="nv-howto-step">
            {r.pic}
            <span className="nv-howto-cap">
              <b>{i + 1}</b>
              <span>{r.caption}</span>
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}

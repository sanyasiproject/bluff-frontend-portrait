import { useState } from 'react';
import { cx } from '../lib/cards';
import { errorText } from '../lib/api';
import { ConfirmBox } from './ConfirmBox';

/** the star on a game: favourite or unfavourite this game for my account, after a yes */
export function FavGameButton({ name, on, onSet, className }: { name: string; on: boolean; onSet: (on: boolean) => Promise<void>; className?: string }) {
  const [asking, setAsking] = useState(false);
  const [error, setError] = useState('');
  return (
    <>
      <button
        type="button"
        className={cx('fav-game', on && 'on', className)}
        aria-pressed={on}
        aria-label={on ? `Remove ${name} from favourites` : `Add ${name} to favourites`}
        onClick={(e) => {
          e.stopPropagation();
          setError('');
          setAsking(true);
        }}
      >
        {on ? '★' : '☆'}
      </button>
      {asking && (
        <ConfirmBox
          title={on ? `Remove ${name} from favourites?` : `Add ${name} to favourites?`}
          body={error || (on ? 'It goes back to its usual place in the list.' : 'Favourite games come first on your home page.')}
          action={on ? 'Remove' : 'Add'}
          danger={on}
          onCancel={() => setAsking(false)}
          onConfirm={() => {
            void onSet(!on)
              .then(() => setAsking(false))
              .catch((err) => setError(errorText(err)));
          }}
        />
      )}
    </>
  );
}

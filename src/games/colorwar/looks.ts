// Colour Wars dot looks (each player's pick, seen by everyone): the dots in a player's cells take that player's shape; the cell keeps their colour
import { gameLookOf } from '../../lib/gameLooks';
import type { PublicPlayer } from '../../types';

/** each player's dot look by id (Classic by default) */
export const dotLooks = (players: readonly PublicPlayer[], ids: readonly string[]): Record<string, string> => Object.fromEntries(ids.map((id) => [id, gameLookOf(players, 'colorwar', id).dots]));

/** the class a dot look adds to each dot (none for Classic, so it stays as it always was) */
export const dotLookClass = (look: string | undefined): string | false => !!look && look !== 'classic' && `dl-${look}`;

import type { Dict, Pattern } from './types';

// paid extras: throwing back, over the room's screens (the sounds' names: hi.fun.ts). The same file in both apps.
export const D: Dict = {
  'Throw 3 back': '3 वापस फेंकें',
};

export const P: Pattern[] = [[/^(.+) threw this$/, '$1 ने यह फेंका']];

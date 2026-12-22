import { useRef } from 'react';

/** the value, or the last one there was: a board keeps facing the same way once an offline game ends and nobody is "You" */
export function useKept<T>(value: T | null | undefined): T | null {
  const last = useRef<T | null>(null);
  if (value != null) last.current = value;
  return last.current;
}

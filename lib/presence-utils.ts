import { PresenceEntry, PresenceType } from '@/types/presence';
import { formatDate } from './date-utils';

export function getPresenceForDate(entries: PresenceEntry[], date: Date, user: string): PresenceType | undefined {
  const entry = entries.find(
    entry => formatDate(entry.date) === formatDate(date) && entry.user === user
  );
  return entry?.type;
}

export function getUsersForPresence(entries: PresenceEntry[], date: Date, type: PresenceType): string[] {
  return entries
    .filter(entry => 
      formatDate(entry.date) === formatDate(date) && 
      entry.type === type
    )
    .map(entry => entry.user);
}
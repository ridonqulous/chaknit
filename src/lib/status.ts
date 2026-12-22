import type { CollectionEntry } from 'astro:content';

export type Status = CollectionEntry<'strik'>['data']['status'];

/**
 * Al tekst der afhænger af status bor her. Hun skriver aldrig selv ordlyden —
 * hun vælger kun status i dropdownen, og teksten følger med.
 */
interface StatusTekst {
  /** Lille mærkat på kortet og på siden. */
  mærkat: string;
  /** Overskrift over handlingen nederst på siden. */
  opfordring: string;
  /** Tekst på den primære knap. `null` = ingen knap. */
  knap: string | null;
}

export const STATUS_TEKST: Record<Status, StatusTekst> = {
  ledig: {
    mærkat: 'Ledig',
    opfordring: 'Denne kan få et nyt hjem.',
    knap: 'Skriv til mig på Instagram',
  },
  bestilling: {
    mærkat: 'Kan laves på bestilling',
    opfordring:
      'Vil du have en lignende — eventuelt i andre farver eller garn? Så skriv endelig.',
    knap: 'Skriv til mig på Instagram',
  },
  visning: {
    mærkat: 'Kun til visning',
    opfordring: 'Denne er ikke til at få, men den må gerne ses.',
    knap: null,
  },
};

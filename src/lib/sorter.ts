import type { CollectionEntry } from 'astro:content';

type Strik = CollectionEntry<'strik'>;

/** Nyeste først. Datoen bruges kun her — udadtil vises kun årstallet. */
export function nyesteFoerst(a: Strik, b: Strik): number {
  return b.data.dato.getTime() - a.data.dato.getTime();
}

export function aarAf(dato: Date): number {
  return dato.getFullYear();
}

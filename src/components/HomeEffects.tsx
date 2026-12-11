'use client';
import { useEffect } from 'react';
import { initHome } from '@/lib/home';
import { initInspect } from '@/lib/inspect';

/* Starts the homepage's behaviour once, after the static page has hydrated. */
export default function HomeEffects() {
  useEffect(() => {
    const w = window as unknown as { __homeOn?: boolean };
    if (w.__homeOn) return;
    w.__homeOn = true;
    initHome();
    initInspect();
  }, []);
  return null;
}

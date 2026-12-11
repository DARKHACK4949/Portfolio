'use client';
import { useEffect } from 'react';
import { initCase } from '@/lib/case';
import { initInspect } from '@/lib/inspect';

/* Starts a case study's behaviour once, after the static page has hydrated. */
export default function CaseEffects() {
  useEffect(() => {
    const w = window as unknown as { __caseOn?: boolean };
    if (w.__caseOn) return;
    w.__caseOn = true;
    initCase();
    initInspect();
  }, []);
  return null;
}

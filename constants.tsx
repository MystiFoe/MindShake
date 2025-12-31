import React from 'react';

export const GEMINI_MODEL = 'gemini-3-flash-preview';

export const Icons = {
  MigSakLogo: ({ className = "h-5" }: { className?: string }) => (
    <svg viewBox="0 0 300 60" className={className} fill="currentColor" xmlns="http://www.w3.org/2000/svg">
      <path d="M10 50V10H25L35 30L45 10H60V50H48V25L38 45H32L22 25V50H10Z" />
      <path d="M75 10V50H87V10H75Z" />
      <path d="M100 30C100 19 108 10 120 10H135V20H120C114 20 112 24 112 30C112 36 114 40 120 40H128V32H120V22H140V50H120C108 50 100 41 100 30Z" />
      <path d="M150 40H170V50H150C140 50 135 45 135 35V25C135 15 140 10 150 10H170V20H152C147 20 147 24 147 26V34C147 36 147 40 152 40Z" />
      <path d="M185 10L175 50H188L190 40H205L207 50H220L210 10H185ZM192 30L197.5 15L203 30H192Z" />
      <path d="M230 10L245 30L230 50H243L258 30L243 10H230ZM258 30L273 50H286L271 30L286 10H273L258 30Z" />
    </svg>
  ),
  MindShakeLogo: ({ className = "h-6" }: { className?: string }) => (
    <svg viewBox="0 0 400 60" className={className} fill="currentColor" xmlns="http://www.w3.org/2000/svg">
       {/* Reusing M style from MigSak */}
      <path d="M10 50V10H25L35 30L45 10H60V50H48V25L38 45H32L22 25V50H10Z" />
      <path d="M75 10V50H87V10H75Z" />
      <path d="M100 10V50H112V25L125 50H138V10H126V35L113 10H100Z" />
      <path d="M150 10C165 10 175 18 175 30C175 42 165 50 150 50H140V10H150ZM152 40C160 40 163 36 163 30C163 24 160 20 152 20H152V40H152Z" />
      {/* S character matching MigSak style */}
      <path d="M185 40H205V50H185C175 50 170 45 170 35V32H182V35C182 40 185 40 185 40ZM205 20H185V10H205C215 10 220 15 220 25V28H208V25C208 20 205 20 205 20Z" />
      <path d="M230 10V50H242V35H255V50H267V10H255V25H242V10H230Z" />
      <path d="M285 10L275 50H288L290 40H305L307 50H320L310 10H285ZM292 30L297.5 15L303 30H292Z" />
      <path d="M330 10V50H342V35L355 50H367L350 30L365 10H352L342 25V10H330Z" />
      <path d="M375 10V50H395V40H387V35H395V25H387V20H395V10H375Z" />
    </svg>
  ),
  Shield: () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
  ),
  Mic: () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="23"/><line x1="8" y1="23" x2="16" y2="23"/></svg>
  ),
  Image: () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>
  ),
  Sparkle: () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 3c.132 0 .263 0 .393 0a7.5 7.5 0 0 0 7.92 12.446a9 9 0 1 1-8.313-12.454z" />
      <path d="M12 10V4" /><path d="M12 20v-6" /><path d="M16 12h-8" />
    </svg>
  ),
  Search: () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
  ),
  Delete: () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>
  ),
  Sun: () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>
  ),
  Moon: () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>
  )
};
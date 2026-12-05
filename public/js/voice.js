// Voice in and out.
//  - Read aloud: only when she presses the button (a phone that suddenly talks could
//    put her in danger). Amharic uses recorded clips made with OmniVoice Amharic
//    (Apache-2.0), so it works on phones that have no Amharic voice. Other
//    languages use the phone's own voice if it has one.
//  - Speech input: the browser's speech recogniser. Chrome sends the audio to its
//    provider to turn it into text; we say so before listening. We never record it.

import { T } from './i18n.js';

let clipKeys = null;
let current = null;
let stopFlag = false;

async function loadClips() {
  if (clipKeys) return clipKeys;
  try {
    const res = await fetch('/audio/am/manifest.json');
    clipKeys = res.ok ? new Set((await res.json()).keys) : new Set();
  } catch { clipKeys = new Set(); }
  return clipKeys;
}

function synthVoice(lang) {
  if (!('speechSynthesis' in window)) return null;
  const want = { en: 'en', am: 'am', om: 'om', ti: 'ti' }[lang];
  return speechSynthesis.getVoices().find((v) => v.lang.toLowerCase().startsWith(want)) || null;
}

/** Can we read this language aloud on this phone? */
export async function canSpeak(lang) {
  if (lang === 'am') return (await loadClips()).size > 0 || Boolean(synthVoice('am'));
  return Boolean(synthVoice(lang));
}

function playClip(url) {
  return new Promise((resolve) => {
    const a = new Audio(url);
    current = a;
    a.onended = resolve;
    a.onerror = resolve;
    a.play().catch(resolve);
  });
}

function sayText(text, lang) {
  return new Promise((resolve) => {
    const v = synthVoice(lang);
    if (!v) return resolve();
    const u = new SpeechSynthesisUtterance(text);
    u.voice = v;
    u.lang = v.lang;
    u.rate = 0.9;
    u.onend = resolve;
    u.onerror = resolve;
    speechSynthesis.speak(u);
  });
}

/** Read a list of i18n keys (or {text}) aloud, one after another. */
export async function speak(items, lang) {
  stop();
  stopFlag = false;
  const clips = lang === 'am' ? await loadClips() : new Set();
  for (const item of items) {
    if (stopFlag) break;
    const key = typeof item === 'string' ? item : null;
    if (key && lang === 'am' && clips.has(key)) await playClip(`/audio/am/${key}.mp3`);
    else await sayText(key ? (T[key]?.[lang] ?? T[key]?.en ?? key) : item.text, lang);
  }
}

export function stop() {
  stopFlag = true;
  if (current) { current.pause(); current = null; }
  if ('speechSynthesis' in window) speechSynthesis.cancel();
}

const Recognition = globalThis.SpeechRecognition || globalThis.webkitSpeechRecognition;
export const canListen = Boolean(Recognition);

/** Listen once. Resolves with the text heard, or rejects with a reason. */
export function listen(speechLang) {
  return new Promise((resolve, reject) => {
    if (!Recognition) return reject(new Error('unsupported'));
    const r = new Recognition();
    r.lang = speechLang;
    r.interimResults = false;
    r.maxAlternatives = 1;
    let done = false;
    r.onresult = (e) => { done = true; resolve(e.results[0][0].transcript || ''); };
    r.onerror = (e) => { done = true; reject(new Error(e.error || 'error')); };
    r.onend = () => { if (!done) resolve(''); };
    try { r.start(); } catch (err) { reject(err); }
  });
}

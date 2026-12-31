// English is at / and Japanese at /ja/. Interface text uses t(english, japanese); text in content/ is Japanese, with English in content/en/.
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { parse } from 'yaml';

export const LANGS = ['en', 'ja'] as const;
export type Lang = (typeof LANGS)[number];

/** For getStaticPaths: makes the same page in each language. */
export const langPaths = <P extends Record<string, string>>(list: P[] = [{} as P]) =>
  LANGS.flatMap((l) => list.map((params) => ({ params: { ...params, lang: l === 'en' ? undefined : l } })));

export const langOf = (pathname: string): Lang => (/^\/ja(\/|$)/.test(pathname) ? 'ja' : 'en');

export function i18n(url: URL) {
  const lang = langOf(url.pathname);
  const ja = lang === 'ja';
  const bare = ja ? url.pathname.replace(/^\/ja/, '') || '/' : url.pathname;
  return {
    lang,
    t: <T,>(en: T, jaText: T): T => (ja ? jaText : en),
    /** Link to a page in the same language. Use it for every internal link except images. */
    L: (p: string) => (ja ? `/ja${p}` : p),
    join: (xs: string[]) => xs.join(ja ? '、' : ', '),
    /** Adds a note in parentheses */
    paren: (s: string) => (ja ? `（${s}）` : ` (${s})`),
    dot: ja ? '・' : ' · ',
    /** Path without the language, and the same page in each language */
    bare,
    paths: { en: bare, ja: `/ja${bare}` } as Record<Lang, string>,
  };
}

const JA = /[\u3000-\u30ff\u4e00-\u9fff\uff00-\uffef]/;
const dir = path.resolve('content/en');
/** Reads all translations (Japanese → English) in content/en/ */
export const readDict = () => new Map<string, string>(readdirSync(dir).flatMap((f) => Object.entries(parse(readFileSync(path.join(dir, f), 'utf8')) as Record<string, string>)));

/** Translates content values into English. A missing translation stops the build. */
export function toEnglish<T>(value: T, dict: Map<string, string>, where: string): T {
  const walk = (v: unknown): unknown => {
    if (typeof v === 'string') {
      if (!JA.test(v)) return v;
      // Only the brackets and separators are full-width
      const hit = dict.get(v) ?? (/[\u3040-\u30ff\u4e00-\u9fff]/.test(v) ? undefined : v.replace(/（/g, ' (').replace(/）/g, ')').replace(/／/g, ' / ').replace(/、/g, ', '));
      if (!hit) throw new Error(`No English translation: ${where} "${v}". Add it to content/en/`);
      return hit;
    }
    if (Array.isArray(v)) return v.map(walk);
    if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, walk(x)]));
    return v;
  };
  return walk(value) as T;
}

import de from './de';
import en from './en';
import { languages, type Lang } from '../config';

const dict = { de, en };

export function t(lang: Lang) {
  return dict[lang];
}

export function langPaths() {
  return languages.map((lang) => ({ params: { lang } }));
}

/** Same page in the other language: /de/impressum/ -> /en/impressum/ */
export function switchLangPath(pathname: string, target: Lang) {
  return pathname.replace(/^\/(de|en)(?=\/|$)/, `/${target}`);
}

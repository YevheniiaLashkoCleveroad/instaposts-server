import * as en from './locales/en.json';

type Translations = Record<string, string>;

const locales: Record<string, Translations> = {
    en: en as Translations,
};

export class Translator {
    static translate(key: string, lang: string = 'en'): string {
        const messages = locales[lang] || locales.en;
        return messages[key] || key;
    }
}

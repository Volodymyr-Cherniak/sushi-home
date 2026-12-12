// Everything the manager can edit lives in one "content" object.
// The site, the admin panel and the Netlify functions all use this file.
//
// content = {
//   items: [{ id, img, price, weight, hidden, name: {ukr, eng}, text: {ukr, eng} }],
//   texts: { ukr: {...}, eng: {...} }   // see EDITABLE_TEXTS
// }
import {Generalstate} from "../constans.js";

export const LANGS = ['ukr', 'eng'];

// Texts the manager can change: section -> keys
export const EDITABLE_TEXTS = {
  hero: ['badge', 'title', 'subtitle'],
  footer: ['tagline', 'hours'],
  contactPage: ['textGeneral', 'workTime', 'myContactPhone'],
};

// only web links or links to our own site are allowed as photo addresses
const imgUrl = (v) => {
  const s = str(v, 1000);
  return /^(https?:\/\/|\/(?!\/))/i.test(s) ? s : '';
};

const str = (v, max = 500) => (typeof v === 'string' ? v : v == null ? '' : String(v)).trim().slice(0, max);

const defaultTexts = (lang) => {
  const loc = Generalstate.language[lang].localization;
  const out = {};
  for (const [section, keys] of Object.entries(EDITABLE_TEXTS)) {
    out[section] = {};
    keys.forEach(k => { out[section][k] = loc[section][k]; });
  }
  return out;
};

// Built-in menu: used until the manager saves anything, and as a fallback
export const defaultContent = {
  items: Generalstate.language.ukr.items.map(ukr => {
    const eng = Generalstate.language.eng.items.find(el => el.id === ukr.id) || ukr;
    return {
      id: ukr.id,
      img: ukr.img,
      price: ukr.price,
      weight: parseInt(ukr.weight, 10) || 0,
      hidden: false,
      name: {ukr: ukr.name, eng: eng.name},
      text: {ukr: ukr.text, eng: eng.text},
    };
  }),
  texts: {ukr: defaultTexts('ukr'), eng: defaultTexts('eng')},
};

// Cleans up anything that comes from storage or from the admin form.
// Never throws: bad fields fall back to safe values.
export const normalizeContent = (raw) => {
  const src = raw && typeof raw === 'object' ? raw : {};
  const seen = new Set();

  const items = (Array.isArray(src.items) ? src.items : [])
    .map(it => {
      const id = Math.floor(Number(it && it.id));
      if (!(id > 0) || seen.has(id)) return null;
      seen.add(id);
      const price = Number(it.price);
      const weight = Math.floor(Number(it.weight));
      return {
        id,
        img: imgUrl(it.img),
        price: price >= 0 && price < 100000 ? Math.round(price * 100) / 100 : 0,
        weight: weight >= 0 && weight < 100000 ? weight : 0,
        hidden: !!it.hidden,
        name: {ukr: str(it.name && it.name.ukr, 120), eng: str(it.name && it.name.eng, 120)},
        text: {ukr: str(it.text && it.text.ukr, 1000), eng: str(it.text && it.text.eng, 1000)},
      };
    })
    .filter(Boolean);

  const texts = {};
  LANGS.forEach(lang => {
    texts[lang] = {};
    for (const [section, keys] of Object.entries(EDITABLE_TEXTS)) {
      texts[lang][section] = {};
      keys.forEach(k => {
        const v = src.texts && src.texts[lang] && src.texts[lang][section] && src.texts[lang][section][k];
        texts[lang][section][k] = typeof v === 'string' ? str(v) : defaultContent.texts[lang][section][k];
      });
    }
  });

  return {items: raw && Array.isArray(src.items) ? items : defaultContent.items, texts};
};

// Menu items in the shape the site components use, for one language.
// Hidden (stop-list) dishes are left out.
export const localizeItems = (content, lang) =>
  content.items
    .filter(it => !it.hidden)
    .map(it => ({
      id: it.id,
      name: it.name[lang] || it.name.ukr,
      text: it.text[lang] || it.text.ukr,
      img: it.img,
      price: it.price,
      currency: '₴',
      weight: it.weight ? `${it.weight}${lang === 'eng' ? 'g' : 'г'}` : '',
      count: 1,
    }));

// UI texts for one language: fixed button labels etc. plus the editable texts
export const localizeTexts = (content, lang) => {
  const base = Generalstate.language[lang].localization;
  const out = {...base};
  for (const section of Object.keys(EDITABLE_TEXTS)) {
    out[section] = {...base[section], ...content.texts[lang][section]};
  }
  return out;
};

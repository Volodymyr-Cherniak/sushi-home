import {buildState} from "./reducer";
import {normalizeContent} from "../content/content";

// Saved in the browser: the cart, the language and the last menu we got from the server.
// The menu copy lets the page show current prices instantly, before the fresh menu arrives.
const STATE_KEY = 'app_state';
const CONTENT_KEY = 'content_cache';

export const saveState = (state) => {
  try {
    const toSave = {
      english: state.english,
      inCart: state.inCart.map(({id, count}) => ({id, count})),
    };
    window.localStorage.setItem(STATE_KEY, JSON.stringify(toSave));
  } catch (err) {
    console.log(err);
  }
};

export const saveContentCache = (content) => {
  try {
    window.localStorage.setItem(CONTENT_KEY, JSON.stringify(content));
  } catch (err) {
    console.log(err);
  }
};

const loadContentCache = () => {
  try {
    const raw = JSON.parse(window.localStorage.getItem(CONTENT_KEY));
    return raw ? normalizeContent(raw) : undefined;
  } catch (err) {
    return undefined;
  }
};

export const loadState = () => {
  try {
    const saved = JSON.parse(window.localStorage.getItem(STATE_KEY)) || {};
    const content = loadContentCache();
    return buildState({
      english: !!saved.english,
      inCart: Array.isArray(saved.inCart) ? saved.inCart : [],
      ...(content ? {content} : {}),
    });
  } catch (err) {
    return undefined;
  }
};

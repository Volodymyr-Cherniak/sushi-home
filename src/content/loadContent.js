import {normalizeContent} from "./content";
import {setContent} from "../redux/actions";
import {saveContentCache} from "../redux/constants";

// Fetches the current menu from the server and puts it into the store.
// If the request fails, the site keeps showing the built-in (or cached) menu.
export default async function loadContent(store) {
  try {
    const res = await fetch('/.netlify/functions/content', {cache: 'no-store'});
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const content = normalizeContent(await res.json());
    saveContentCache(content);
    store.dispatch(setContent(content));
  } catch (err) {
    console.warn('Menu from server is not available, showing built-in menu.', err);
  }
}

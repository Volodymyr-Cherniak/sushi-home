// Where the editable site content is kept (Netlify Blobs).
import {getStore} from "@netlify/blobs";
import {defaultContent, normalizeContent} from "../../src/content/content.js";

// Production and previews use different stores, so testing a Deploy Preview
// never changes the menu on the live site.
export const storeName = (context) => {
  const ctx = (context && context.deploy && context.deploy.context) || process.env.CONTEXT || 'dev';
  return ctx === 'production' ? 'site-content' : 'site-content-preview';
};

export const contentStore = (context) => getStore({name: storeName(context), consistency: 'strong'});

// dish photos uploaded in the admin panel (also split between production and previews)
export const imageStore = (context) => getStore({name: `${storeName(context)}-images`, consistency: 'strong'});

// Current content; the built-in menu if nothing was saved yet or storage fails
export const loadContent = async (context) => {
  try {
    const saved = await contentStore(context).get('content', {type: 'json'});
    return saved ? normalizeContent(saved) : defaultContent;
  } catch (err) {
    console.error('Could not read content, using built-in menu', err);
    return defaultContent;
  }
};

export const saveContent = async (context, content) => {
  const clean = normalizeContent(content);
  await contentStore(context).setJSON('content', clean);
  return clean;
};

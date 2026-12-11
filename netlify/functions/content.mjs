// Public: returns the current menu and texts for the site.
// URL: /.netlify/functions/content
import {loadContent} from "../lib/store.mjs";

export default async (req, context) => {
  if (req.method !== 'GET') return new Response('Method not allowed', {status: 405});

  const content = await loadContent(context);
  return new Response(JSON.stringify(content), {
    status: 200,
    headers: {
      'Content-Type': 'application/json',
      // always fresh, so the manager's changes appear right away
      'Cache-Control': 'no-store',
    },
  });
};

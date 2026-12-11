// Admin: read and save the whole menu + texts. URL: /.netlify/functions/admin-content
//   GET -> current content
//   PUT -> save content (validated); the previous version is kept as a backup
import {json, requireAdmin} from "../lib/auth.mjs";
import {contentStore, loadContent, saveContent} from "../lib/store.mjs";

const KEEP_BACKUPS = 20;

export default async (req, context) => {
  const denied = requireAdmin(req);
  if (denied) return denied;

  if (req.method === 'GET') {
    return json(200, {ok: true, content: await loadContent(context)});
  }

  if (req.method === 'PUT') {
    let body;
    try {
      body = await req.json();
    } catch {
      return json(400, {ok: false, error: 'json'});
    }
    if (!body || !body.content || !Array.isArray(body.content.items)) {
      return json(400, {ok: false, error: 'content'});
    }

    try {
      // backup of what is being replaced
      const store = contentStore(context);
      const previous = await store.get('content', {type: 'json'});
      if (previous) {
        await store.setJSON(`backup/${new Date().toISOString()}`, previous);
        const {blobs} = await store.list({prefix: 'backup/'});
        const old = blobs.map(b => b.key).sort().slice(0, -KEEP_BACKUPS);
        await Promise.all(old.map(k => store.delete(k)));
      }

      const saved = await saveContent(context, body.content);
      return json(200, {ok: true, content: saved});
    } catch (err) {
      console.error('Save failed', err);
      return json(500, {ok: false, error: 'save'});
    }
  }

  return json(405, {ok: false, error: 'method'});
};

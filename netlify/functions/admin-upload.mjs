// Admin: upload a dish photo. URL: /.netlify/functions/admin-upload
// Body: the image itself (the admin page shrinks it to max 1200px JPEG first).
// Returns {ok, url} – a link served by the "image" function.
import {randomBytes} from "node:crypto";
import {json, requireAdmin} from "../lib/auth.mjs";
import {imageStore} from "../lib/store.mjs";

const MAX_BYTES = 4 * 1024 * 1024;
const TYPES = {'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp'};

// checks the first bytes, so only real images get stored
const looksLikeImage = (b, type) =>
  (type === 'image/jpeg' && b[0] === 0xff && b[1] === 0xd8) ||
  (type === 'image/png' && b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) ||
  (type === 'image/webp' && b.slice(0, 4).toString() === 'RIFF' && b.slice(8, 12).toString() === 'WEBP');

export default async (req, context) => {
  const denied = requireAdmin(req);
  if (denied) return denied;
  if (req.method !== 'POST') return json(405, {ok: false, error: 'method'});

  const type = (req.headers.get('content-type') || '').split(';')[0].trim();
  if (!TYPES[type]) return json(415, {ok: false, error: 'type'});

  const buf = Buffer.from(await req.arrayBuffer());
  if (!buf.length) return json(400, {ok: false, error: 'empty'});
  if (buf.length > MAX_BYTES) return json(413, {ok: false, error: 'too_big'});
  if (!looksLikeImage(buf, type)) return json(415, {ok: false, error: 'type'});

  const key = `dish-${Date.now()}-${randomBytes(4).toString('hex')}.${TYPES[type]}`;
  try {
    await imageStore(context).set(key, buf, {metadata: {type}});
  } catch (err) {
    console.error('Upload failed', err);
    return json(500, {ok: false, error: 'save'});
  }
  return json(200, {ok: true, url: `/.netlify/functions/image?key=${encodeURIComponent(key)}`});
};

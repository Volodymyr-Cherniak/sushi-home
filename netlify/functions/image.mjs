// Public: serves dish photos uploaded in the admin panel.
// URL: /.netlify/functions/image?key=dish-....jpg
import {imageStore} from "../lib/store.mjs";

export default async (req, context) => {
  const key = new URL(req.url).searchParams.get('key') || '';
  if (!/^dish-[\w-]+\.(jpg|png|webp)$/.test(key)) return new Response('Not found', {status: 404});

  try {
    const res = await imageStore(context).getWithMetadata(key, {type: 'arrayBuffer'});
    if (!res) return new Response('Not found', {status: 404});
    return new Response(res.data, {
      status: 200,
      headers: {
        'Content-Type': (res.metadata && res.metadata.type) || 'image/jpeg',
        // every upload gets a new key, so the file never changes
        'Cache-Control': 'public, max-age=31536000, immutable',
        'X-Content-Type-Options': 'nosniff',
      },
    });
  } catch (err) {
    console.error('Image read failed', err);
    return new Response('Error', {status: 500});
  }
};

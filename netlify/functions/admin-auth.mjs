// Admin session: URL /.netlify/functions/admin-auth
//   GET    -> {ok, loggedIn, configured}
//   POST   -> log in with {password}
//   DELETE -> log out
import {
  checkPassword, clearCookie, clearFails, createSession, isConfigured, isLoggedIn,
  json, recordFail, sessionCookie, tooManyFails,
} from "../lib/auth.mjs";

export default async (req, context) => {
  const ip = (context && context.ip) || req.headers.get('x-nf-client-connection-ip') || 'unknown';

  if (req.method === 'GET') {
    return json(200, {ok: true, loggedIn: isLoggedIn(req), configured: isConfigured()});
  }

  if (req.method === 'DELETE') {
    return json(200, {ok: true}, {'Set-Cookie': clearCookie()});
  }

  if (req.method === 'POST') {
    if (req.headers.get('x-admin') !== '1') return json(403, {ok: false, error: 'csrf'});
    if (!isConfigured()) return json(500, {ok: false, error: 'config'});
    if (await tooManyFails(ip)) return json(429, {ok: false, error: 'too_many'});

    let body = {};
    try { body = await req.json(); } catch { /* empty */ }

    if (!checkPassword(body.password || '')) {
      await recordFail(ip);
      return json(401, {ok: false, error: 'wrong'});
    }
    await clearFails(ip);
    return json(200, {ok: true}, {'Set-Cookie': sessionCookie(createSession())});
  }

  return json(405, {ok: false, error: 'method'});
};

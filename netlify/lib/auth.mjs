// Admin login: one manager, one password (ADMIN_PASSWORD in Netlify environment variables).
// After login the browser keeps a signed, HttpOnly session cookie for 7 days.
// Changing ADMIN_PASSWORD in Netlify logs everybody out.
import {createHmac, timingSafeEqual} from "node:crypto";
import {getStore} from "@netlify/blobs";

const COOKIE = 'admin_session';
const SESSION_DAYS = 7;
const MAX_FAILS = 5;                 // wrong passwords allowed...
const FAIL_WINDOW_MS = 15 * 60e3;    // ...per 15 minutes per IP

const password = () => process.env.ADMIN_PASSWORD || '';

// signing key derived from the password
const key = () => createHmac('sha256', 'sushi-home-admin').update(password()).digest();
const sign = (data) => createHmac('sha256', key()).update(data).digest('base64url');

const safeEqual = (a, b) => {
  const ha = createHmac('sha256', 'cmp').update(String(a)).digest();
  const hb = createHmac('sha256', 'cmp').update(String(b)).digest();
  return timingSafeEqual(ha, hb);
};

export const isConfigured = () => password().length >= 8;

export const checkPassword = (input) => isConfigured() && safeEqual(input, password());

export const createSession = () => {
  const payload = Buffer.from(JSON.stringify({exp: Date.now() + SESSION_DAYS * 864e5})).toString('base64url');
  return `${payload}.${sign(payload)}`;
};

const readCookie = (req, name) => {
  const header = req.headers.get('cookie') || '';
  for (const part of header.split(';')) {
    const [k, ...v] = part.trim().split('=');
    if (k === name) return v.join('=');
  }
  return null;
};

export const isLoggedIn = (req) => {
  if (!isConfigured()) return false;
  const token = readCookie(req, COOKIE);
  if (!token || !token.includes('.')) return false;
  const [payload, sig] = token.split('.');
  if (!safeEqual(sig, sign(payload))) return false;
  try {
    const {exp} = JSON.parse(Buffer.from(payload, 'base64url').toString());
    return typeof exp === 'number' && exp > Date.now();
  } catch {
    return false;
  }
};

export const sessionCookie = (token) =>
  `${COOKIE}=${token}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${SESSION_DAYS * 86400}`;

export const clearCookie = () => `${COOKIE}=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=0`;

export const json = (status, body, headers = {}) => new Response(JSON.stringify(body), {
  status,
  headers: {'Content-Type': 'application/json', 'Cache-Control': 'no-store', ...headers},
});

// For every admin endpoint that changes something: logged in + request made by our admin page
export const requireAdmin = (req) => {
  if (!isLoggedIn(req)) return json(401, {ok: false, error: 'auth'});
  if (req.method !== 'GET' && req.headers.get('x-admin') !== '1') return json(403, {ok: false, error: 'csrf'});
  return null;
};

// ---- brute-force protection ----
const failStore = () => getStore({name: 'admin-login-fails', consistency: 'strong'});
const ipKey = (ip) => `ip-${String(ip || 'unknown').replace(/[^\w.:-]/g, '_').slice(0, 100)}`;

export const tooManyFails = async (ip) => {
  try {
    const rec = await failStore().get(ipKey(ip), {type: 'json'});
    return !!rec && rec.count >= MAX_FAILS && Date.now() - rec.first < FAIL_WINDOW_MS;
  } catch {
    return false;
  }
};

export const recordFail = async (ip) => {
  try {
    const store = failStore();
    const rec = await store.get(ipKey(ip), {type: 'json'});
    const fresh = !rec || Date.now() - rec.first >= FAIL_WINDOW_MS;
    await store.setJSON(ipKey(ip), fresh ? {count: 1, first: Date.now()} : {count: rec.count + 1, first: rec.first});
  } catch (err) {
    console.error('Could not record failed login', err);
  }
};

export const clearFails = async (ip) => {
  try { await failStore().delete(ipKey(ip)); } catch { /* ignore */ }
};

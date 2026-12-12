// Order history (Netlify Blobs). One record per order, grouped by month:
//   o/2026-12/2026-12-12T18:01:02.123Z-ab12cd.json
// so two orders at the same moment never overwrite each other.
import {randomBytes} from "node:crypto";
import {getStore} from "@netlify/blobs";
import {storeName} from "./store.mjs";
import {priceItems} from "../../src/order/orderText.js";

export const STATUSES = ['new', 'done', 'cancelled'];
const KEEP_PERSONAL_DAYS = 365; // after that name, phone and comment are erased

export const ordersStore = (context) => getStore({name: `${storeName(context)}-orders`, consistency: 'strong'});

const clean = (v, max) => String(v ?? '').trim().slice(0, max);

// short code shown to the manager and in Telegram, e.g. "A3F2C1"
const newCode = () => randomBytes(3).toString('hex').toUpperCase();

export const buildOrderRecord = (order, content, now = new Date()) => {
  const items = priceItems(order.items, content).map(it => ({
    id: it.id, name: it.name, count: it.count, price: it.sum / it.count, sum: it.sum,
  }));
  const iso = now.toISOString();
  return {
    key: `o/${iso.slice(0, 7)}/${iso}-${randomBytes(3).toString('hex')}`,
    code: newCode(),
    createdAt: iso,
    status: 'new',
    name: clean(order.name, 60),
    phone: clean(order.phone, 30),
    sticks: clean(order.sushiSticks, 10),
    comment: clean(order.info, 500),
    lang: order.lang === 'eng' ? 'eng' : 'ukr',
    items,
    total: items.reduce((acc, it) => acc + it.sum, 0),
  };
};

export const saveOrder = async (context, record) => {
  await ordersStore(context).setJSON(record.key, record);
  return record;
};

// months that have orders, newest first: ['2026-12', '2026-11', ...]
export const listMonths = async (context) => {
  const {directories} = await ordersStore(context).list({prefix: 'o/', directories: true});
  return directories.map(d => d.replace(/^o\//, '').replace(/\/$/, '')).filter(m => /^\d{4}-\d{2}$/.test(m)).sort().reverse();
};

// all orders of one month, newest first
export const listOrders = async (context, month) => {
  const store = ordersStore(context);
  const {blobs} = await store.list({prefix: `o/${month}/`});
  const records = await Promise.all(blobs.map(b => store.get(b.key, {type: 'json'})));
  return records.filter(Boolean).sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
};

const KEY_RE = /^o\/\d{4}-\d{2}\/[\w:.-]+$/;

// removes one order for good; false if it does not exist
export const deleteOrder = async (context, key) => {
  if (!KEY_RE.test(key)) return false;
  const store = ordersStore(context);
  const rec = await store.get(key, {type: 'json'});
  if (!rec) return false;
  await store.delete(key);
  return true;
};

export const setStatus = async (context, key, status) => {
  if (!STATUSES.includes(status) || !KEY_RE.test(key)) return null;
  const store = ordersStore(context);
  const rec = await store.get(key, {type: 'json'});
  if (!rec) return null;
  const next = {...rec, status, updatedAt: new Date().toISOString()};
  await store.setJSON(key, next);
  return next;
};

// Erases name, phone and comment from orders older than 12 months.
// Sums and dishes stay for the statistics. Runs at most once a day.
export const erasePersonalData = async (context, now = new Date()) => {
  const store = ordersStore(context);
  const today = now.toISOString().slice(0, 10);
  const last = await store.get('meta/last-cleanup', {type: 'text'});
  if (last === today) return 0;
  await store.set('meta/last-cleanup', today);

  const limit = new Date(now.getTime() - KEEP_PERSONAL_DAYS * 864e5).toISOString();
  const months = (await listMonths(context)).filter(m => m <= limit.slice(0, 7));
  let erased = 0;
  for (const month of months) {
    for (const rec of await listOrders(context, month)) {
      if (rec.createdAt < limit && !rec.anonymized) {
        await store.setJSON(rec.key, {...rec, name: '', phone: '', comment: '', anonymized: true});
        erased++;
      }
    }
  }
  return erased;
};

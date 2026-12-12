// Admin: order history. URL: /.netlify/functions/admin-orders
//   GET   ?month=2026-12 -> {months, month, orders}
//   PATCH {key, status}  -> change status (new / done / cancelled)
//   DELETE {key}         -> delete the order from history
import {json, requireAdmin} from "../lib/auth.mjs";
import {deleteOrder, listMonths, listOrders, setStatus} from "../lib/orders.mjs";

export default async (req, context) => {
  const denied = requireAdmin(req);
  if (denied) return denied;

  try {
    if (req.method === 'GET') {
      const months = await listMonths(context);
      const asked = new URL(req.url).searchParams.get('month');
      const month = /^\d{4}-\d{2}$/.test(asked || '') ? asked : (months[0] || new Date().toISOString().slice(0, 7));
      const orders = await listOrders(context, month);
      return json(200, {ok: true, months, month, orders});
    }

    if (req.method === 'PATCH') {
      let body = {};
      try { body = await req.json(); } catch { /* empty */ }
      const updated = await setStatus(context, String(body.key || ''), String(body.status || ''));
      if (!updated) return json(400, {ok: false, error: 'bad_request'});
      return json(200, {ok: true, order: updated});
    }

    if (req.method === 'DELETE') {
      let body = {};
      try { body = await req.json(); } catch { /* empty */ }
      const deleted = await deleteOrder(context, String(body.key || ''));
      if (!deleted) return json(404, {ok: false, error: 'not_found'});
      return json(200, {ok: true});
    }
  } catch (err) {
    console.error('Orders error', err);
    return json(500, {ok: false, error: 'server'});
  }

  return json(405, {ok: false, error: 'method'});
};

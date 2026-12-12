// Netlify Function (URL: /.netlify/functions/order): receives an order from the site and sends it to Telegram.
// Needs two environment variables in Netlify (Site configuration → Environment variables):
//   TELEGRAM_BOT_TOKEN – token from @BotFather
//   TELEGRAM_CHAT_ID   – your chat id (where the bot writes)
import {buildOrderText, validateOrder} from "../../src/order/orderText.js";
import {loadContent} from "../lib/store.mjs";
import {buildOrderRecord, erasePersonalData, saveOrder} from "../lib/orders.mjs";

const json = (status, body) => new Response(JSON.stringify(body), {
  status,
  headers: {'Content-Type': 'application/json'},
});

export default async (req, context) => {
  if (req.method !== 'POST') return json(405, {ok: false, error: 'method'});

  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chatId) {
    console.error('TELEGRAM_BOT_TOKEN or TELEGRAM_CHAT_ID is not set');
    return json(500, {ok: false, error: 'config'});
  }

  let order;
  try {
    order = await req.json();
  } catch {
    return json(400, {ok: false, error: 'json'});
  }

  // hidden "website" field: real people never fill it, simple bots do
  if (order.website) return json(200, {ok: true});

  // prices and the stop-list come from the menu the manager edits
  const content = await loadContent(context);

  const problem = validateOrder(order, order.items, content);
  if (problem) return json(400, {ok: false, error: problem});

  const record = buildOrderRecord(order, content);

  try {
    const tg = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({chat_id: chatId, text: `№ ${record.code}\n${buildOrderText(order, order.items, content)}`}),
    });
    if (!tg.ok) {
      console.error('Telegram error', tg.status, await tg.text());
      return json(502, {ok: false, error: 'telegram'});
    }
  } catch (err) {
    console.error('Telegram request failed', err);
    return json(502, {ok: false, error: 'telegram'});
  }

  // order history for the admin panel; a storage problem must not break the order itself
  try {
    await saveOrder(context, record);
    await erasePersonalData(context);
  } catch (err) {
    console.error('Could not save order to history', err);
  }

  return json(200, {ok: true, code: record.code});
};

// Sends the order to the Netlify function, which forwards it to Telegram.
// Resolves when the order was delivered, throws otherwise.
export default async function sendOrder(args, itemsInCart, lang = 'ukr') {
  const res = await fetch('/.netlify/functions/order', {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify({
      ...args,
      lang,
      items: itemsInCart.map(({id, count}) => ({id, count})),
    }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.ok) throw new Error(data.error || `HTTP ${res.status}`);
}

import {defaultContent} from "../content/content.js";

// Shared by the site (WhatsApp fallback) and the Netlify function (Telegram).
// Names and prices always come from the menu (Ukrainian), never from the client,
// so the owner gets the order in Ukrainian with real prices.
// `content` is the current menu; defaults to the built-in one.

const clean = (value, max) => String(value ?? '').trim().slice(0, max);

// items: [{id, count}] -> [{id, name, count, sum}] (unknown, hidden ids and bad counts are dropped)
export const priceItems = (items, content = defaultContent) =>
  (Array.isArray(items) ? items : [])
    .map(({id, count}) => {
      const dish = content.items.find(el => el.id === Number(id) && !el.hidden);
      const n = Math.floor(Number(count));
      if (!dish || !(n >= 1 && n <= 99)) return null;
      return {id: dish.id, name: dish.name.ukr, count: n, sum: dish.price * n};
    })
    .filter(Boolean);

export const buildOrderText = ({name, phone, sushiSticks, info}, items, content = defaultContent) => {
  const priced = priceItems(items, content);
  const total = priced.reduce((acc, el) => acc + el.sum, 0);
  const sticks = clean(sushiSticks, 10);
  const comment = clean(info, 500);

  const lines = [
    '🍣 Нове замовлення Sushi-Home',
    '',
    `Ім'я: ${clean(name, 60)}`,
    `Телефон: ${clean(phone, 30)}`,
  ];
  if (sticks) lines.push(`Палички: ${sticks}`);
  lines.push('', 'Замовлення:');
  priced.forEach(el => lines.push(`• ${el.name} × ${el.count} = ${el.sum} ₴`));
  lines.push('', `Разом: ${total} ₴`);
  if (comment) lines.push('', `Коментар: ${comment}`);
  return lines.join('\n');
};

// Same rules on the site and on the server
export const validateOrder = ({name, phone}, items, content = defaultContent) => {
  if (!clean(name, 60)) return 'name';
  if (String(phone ?? '').replace(/\D/g, '').length < 9) return 'phone';
  if (!priceItems(items, content).length) return 'items';
  return null;
};

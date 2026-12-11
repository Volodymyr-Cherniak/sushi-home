import {Generalstate} from "../constans.js";

// Shared by the site (WhatsApp fallback) and the Netlify function (Telegram).
// Names and prices always come from the Ukrainian menu, never from the client,
// so the owner gets the order in Ukrainian with real prices.
const menu = Generalstate.language.ukr.items;

const clean = (value, max) => String(value ?? '').trim().slice(0, max);

// items: [{id, count}] -> [{id, name, count, sum}] (unknown ids and bad counts are dropped)
export const priceItems = (items) =>
  (Array.isArray(items) ? items : [])
    .map(({id, count}) => {
      const dish = menu.find(el => el.id === Number(id));
      const n = Math.floor(Number(count));
      if (!dish || !(n >= 1 && n <= 99)) return null;
      return {id: dish.id, name: dish.name, count: n, sum: dish.price * n};
    })
    .filter(Boolean);

export const buildOrderText = ({name, phone, sushiSticks, info}, items) => {
  const priced = priceItems(items);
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
export const validateOrder = ({name, phone}, items) => {
  if (!clean(name, 60)) return 'name';
  if (String(phone ?? '').replace(/\D/g, '').length < 9) return 'phone';
  if (!priceItems(items).length) return 'items';
  return null;
};

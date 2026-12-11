import {Generalstate, WHATSAPP_NUMBER} from "../constans";

// The owner always gets the order in Ukrainian, whatever language the customer used
const ukrName = (id, fallback) =>
  (Generalstate.language.ukr.items.find(el => el.id === id) || {}).name || fallback;

export const buildOrderText = ({name, phone, sushiSticks, info}, itemsInCart) => {
  const total = itemsInCart.reduce((acc, el) => acc + el.sum, 0);
  const lines = [
    '🍣 Нове замовлення Sushi-Home',
    '',
    `Ім'я: ${name.trim()}`,
    `Телефон: ${phone.trim()}`,
  ];
  if (String(sushiSticks).trim()) lines.push(`Палички: ${String(sushiSticks).trim()}`);
  lines.push('', 'Замовлення:');
  itemsInCart.forEach(el => lines.push(`• ${ukrName(el.id, el.name)} × ${el.count} = ${el.sum} ₴`));
  lines.push('', `Разом: ${total} ₴`);
  if (info.trim()) lines.push('', `Коментар: ${info.trim()}`);
  return lines.join('\n');
};

export default function sendWhatsApp(args, itemsInCart) {
  const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(buildOrderText(args, itemsInCart))}`;
  // new tab on desktop; if the browser blocks it, open in the same tab
  const win = window.open(url, '_blank');
  if (win) win.opener = null;
  else window.location.href = url;
}

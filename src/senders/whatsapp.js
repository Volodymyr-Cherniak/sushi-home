import {WHATSAPP_NUMBER} from "../constans";
import {buildOrderText} from "../order/orderText";

// Backup way to order: a WhatsApp link with the order text already filled in
export const whatsappOrderUrl = (args, items, content) =>
  `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(buildOrderText(args, items, content))}`;

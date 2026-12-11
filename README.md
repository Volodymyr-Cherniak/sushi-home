# Sushi-Home

Sushi delivery menu: React 19 + Redux + React Router 7 + Bootstrap 5, built with Vite.

- Menu, item pages, cart (saved in the browser), Ukrainian / English
- Orders are sent to Telegram by a Netlify Function (`netlify/functions/order.mjs`);
  if that fails, the customer can still order via WhatsApp (`WHATSAPP_NUMBER` in `src/constans.js`)

## Telegram setup (Netlify → Site configuration → Environment variables)

- `TELEGRAM_BOT_TOKEN` – token from @BotFather
- `TELEGRAM_CHAT_ID` – chat id where the bot sends orders

`npm run dev` runs only the site; to test ordering locally use `npx netlify dev`.

## Run

```bash
npm install
npm run dev      # dev server on http://localhost:5173
npm run build    # production build into ./build
npm run preview  # serve the build locally
```

Netlify settings are in `netlify.toml` (publishes `./build`).

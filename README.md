# Sushi-Home

Sushi delivery menu: React 19 + Redux + React Router 7 + Bootstrap 5, built with Vite.

- Menu, item pages, cart (saved in the browser), Ukrainian / English
- Orders are sent to WhatsApp (`WHATSAPP_NUMBER` in `src/constans.js`)

## Run

```bash
npm install
npm run dev      # dev server on http://localhost:5173
npm run build    # production build into ./build
npm run preview  # serve the build locally
```

Netlify settings are in `netlify.toml` (publishes `./build`).

# Menivo

[Turkish README](README.md) · [Latest release](https://github.com/OlgunAts/menivo/releases/latest) · [License](LICENSE)

Menivo is a self-hosted QR menu and table ordering app for cafés and restaurants. Write menu content in Turkish and let guests choose Turkish, English, German, Russian or Arabic. The management interface is in Turkish. Guests use a browser and do not need an account.

<p align="center">
<img src="docs/images/restaurant.png" width="245" alt="Mobile restaurant menu">
<img src="docs/images/languages.png" width="245" alt="Language settings">
<img src="docs/images/budget.png" width="245" alt="Budget suggestions">
</p>

## Run locally

Install [Node.js 24](https://nodejs.org/) with npm. On Windows, extract **Source code (zip)** from the latest release and double-click **Menivo.cmd**. Keep the console window open.

To use the terminal instead, run the following commands.

```sh
git clone https://github.com/OlgunAts/menivo.git
cd menivo
npm ci
npm start
```

Open [the dashboard](http://127.0.0.1:3741/). SQLite is built into the supported Node.js runtime. There is no frontend build step. GitHub Pages alone cannot run this app.

- Browse [Luna Coffee](http://127.0.0.1:3741/m/luna) or [Sofra Lokantası](http://127.0.0.1:3741/m/sofra).
- To try an order, open [the sign-in page](http://127.0.0.1:3741/giris), choose **Demo restoran**, open **Masa ve QR kodlar** and follow a table link. Add an item and send the order. Check **Servis ve siparişler** in the dashboard. General menu links are for browsing.
- To start with an empty menu, [register a business](http://127.0.0.1:3741/kayit). Choose **Kafe** or **Restoran**. The built-in account management assigns a 14-day period to new businesses. On your own installation you can change the expiry date under **Platform → Düzenle → Bitiş** without Stripe.

## Features and data

Owners can manage photos, categories, variants, availability, QR codes, campaigns, staff, statistics, Excel imports and menu history. Guests can search, save favorites, vote on new items, plan a meal by budget, split a shared dish, call a waiter or request the bill. Table orders support restaurant kitchen notes.

Use **Ayarlar → Menü dilleri** to select guest languages. Bergamot runs on the server, downloading models as needed. Run `npm run models` once to prepare all four target languages in advance, about 147 MB. No API key is needed for basic operation or translation. Review ingredients, allergens, nutrition estimates and translations against the actual recipe. Demo photos are AI-generated. Sample analytics are illustrative.

![Demo dashboard](docs/images/dashboard.png)

## Hosting checklist

1. Keep the local demo on your own computer. **Local demo accounts include password-free administrative access.** Never expose the demo via a public proxy or tunnel. A phone cannot reach your computer using its own loopback address.
2. Use a clean installation with persistent storage. Copy `.env.example` to `.env`. Set `BASE_URL` to the public HTTPS origin without a trailing slash, plus `ADMIN_EMAIL` and a unique `ADMIN_PASSWORD` of at least 12 characters before the first production start. The credentials initialize the first platform account.
3. Keep Node bound to `127.0.0.1:3741` behind a local HTTPS reverse proxy. Forward requests to Node. Do not serve the entire project directory. Run `npm start` and verify that demo access is disabled on `/giris`.
4. Review public signup, access controls, data retention and operating limits before deployment. A table link allows requests from anyone holding the link. Test each QR code on a real phone before printing.
5. Stop the server before backing up the complete `data/` directory. This includes `menivo.db` for local use, `production.db` for production and `img/` for uploads. Back up any custom `DB` path and secrets separately. The platform's SQLite export excludes photos.

Optional OpenAI features include product drafting, recipe suggestions, image editing and PDF or image imports. These may send content to an external provider and incur charges. Stripe is for 30-day business plans only. Guest orders do not collect payment. See the [configuration guide in Turkish](docs/KURULUM.md) for details.

## Tests and license

With Google Chrome installed, run `npm run test:all` for model preparation, admin, product editor and mobile browser tests. Tests use temporary databases. Payment and AI responses are simulated. Real-device testing and an independent production security review are outside this test suite.

[ISC license](LICENSE). Third-party packages and separately downloaded translation models retain their respective licenses.

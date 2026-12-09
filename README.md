# Eden Fashion Treasures website (HTML, CSS, JavaScript)

No build step and no installs. Double-click `index.html` to open it.

Tested at 320, 360, 390, 430, 600, 768, 820, 1024, 1280, 1440 and 1920 px wide, with no sideways scrolling at any size.

## Files
- `index.html` : landing page (hero, products, occasions, featured piece, contact form)
- `shop.html`  : full shop with category tabs and search
- `about.html` : About us page (story, vision, mission, motto, value). Edit the text directly in this file.
- `css/style.css` : all styling
- `js/data.js` : **edit this to change products, prices, descriptions and the WhatsApp number**
- `js/main.js` : cart, pop-up, WhatsApp links (usually no need to edit)
- `images/` : the shop photos (JPG) plus `hero.svg`, a drawn stand-in used only if the hero photo fails to load

## How WhatsApp works
Every contact path opens WhatsApp to the number in `js/data.js` (`phone`), with the message already typed:
the contact form, "Book a custom order", the cart's "Order on WhatsApp" button, the first-order discount button and the floating chat button.

## Change a product or add a new one
Open `js/data.js`, copy one product block inside `products`, change the `id` (make it unique), name, price, category, description and image file names.

## A piece sold in a price range
Add `priceTo` to the product. `price` is then the lowest price and `priceTo` the highest:

    { id: 3, name: "Bridal dress", price: 350000, priceTo: 500000, ... }

The site then shows "From ₦350,000 – ₦500,000", the cart marks the line "From", and the WhatsApp
order asks the customer to confirm the final price. Leave `priceTo` out for a fixed price.

## Swap a photo
1. Put the new photo (JPG, about 1000 to 1400px on the long side and under 300 KB) in the `images` folder.
2. In `js/data.js`, change the file name in that product's `images: [...]`.
   The first picture is the main one; the second shows on hover, and both appear as
   thumbnails in the pop-up, so a product can have one photo or several.
3. The occasion cards, the "Made for you" slider and the contact section use the same photos.
   Their file names sit directly in `index.html`.
4. The hero picture is `images/reception-1.jpg`, set on `id="heroimg"` in `index.html`.

## Put it online & email orders (Resend)
Upload or connect the repo to **Vercel** (recommended, so `/api/order` runs automatically), Netlify, Cloudflare Pages or GitHub Pages.
To receive a copy of every confirmed order at `edeninspiration28@gmail.com` via **Resend**:
1. Deploy the project on Vercel.
2. Add environment variable `RESEND_API_KEY` (your Resend API key) in Project Settings → Environment Variables.
3. Optional: set `RESEND_FROM` (e.g. `Eden Fashion Treasures <orders@yourdomain.com>` once your domain is verified in Resend) and `ORDER_TO_EMAIL` (defaults to `edeninspiration28@gmail.com`).

## Not included (needs a backend)
Admin panel for uploading products, and online card payments. Orders are handled through WhatsApp.

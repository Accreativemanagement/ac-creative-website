# A&C Creative Management website

Plain HTML/CSS/JS site, plus one server function that sends contact-form leads to Follow Up Boss.

```
index.html                  home page
buyers.html                 buyers page
sellers.html                sellers page
css/styles.css              colors, fonts, layout
js/calculator.js            savings calculator
js/contact.js               sends the contact form to /api/lead
netlify/functions/lead.mjs  /api/lead on Netlify
netlify/lib/lead.mjs        builds the Follow Up Boss lead (host-agnostic)
images/                     cody-headshot.jpg, nav-pin.png (NAV logo)
```

## Deploy on Netlify

1. Put this folder on Netlify. Git is best; drag-and-drop deploys don't run functions, so use Git or the Netlify CLI (`netlify deploy --prod`).
2. In Follow Up Boss: **Admin → API**, create an API key.
3. In Netlify: **Site configuration → Environment variables**, add `FUB_API_KEY` with that key. Redeploy.
4. Submit the form once with your own details. The lead should appear in Follow Up Boss with source **A&C Creative Management website**.

Optional: if you register the site with Follow Up Boss as an integration, add `FUB_SYSTEM` and `FUB_SYSTEM_KEY` too.

Never put the API key in `index.html` or `js/`: anything there is public.

## What each lead looks like in Follow Up Boss

- **Type:** Seller Inquiry for "Sell my home", otherwise General Inquiry
- **Tags:** Website lead, A&C website, Buyer and/or Seller, plus SMS consent when the box is checked
- **Note:** goal, timeline, and whether and when calls/texts consent was given

Follow Up Boss lead-flow rules decide who gets each lead and which action plan runs.

## Preview locally

```
python3 -m http.server 8765
```

The page and calculator work. The form needs the Netlify function, so it only sends on Netlify (or with `netlify dev`).

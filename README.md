# The Chanting Room – Website

A static website with a Naam Jap counter, a theme picker, and sections for the YouTube channel, recommended products and contact details.

## Files

```
chanting-room-website/
├── index.html      Main page (all sections)
├── privacy.html    Privacy policy (draft, needs review before launch)
├── style.css       Layout, responsive rules and the six colour themes
├── script.js       Counter, mala ring, tap ripples and theme picker
└── assets/
    ├── logo.png        Header logo
    ├── favicon.png     Browser tab icon
    └── hero-banner.jpg Home section banner
```

## Requirements

- **No build step, no Node.js, no npm, no frameworks.** Plain HTML, CSS and JavaScript.
- **No external services or fonts** are loaded. The page works offline once downloaded.
- **Browsers:** current versions of Chrome, Edge, Firefox, Safari, and mobile Chrome and Safari (iOS 14+, Android 9+).
- **Hosting:** any static host or plain web server.

## Run locally

Open `index.html` directly in a browser, or start a small local server from this folder:

```bash
# Python 3 (macOS, Linux, Windows)
python3 -m http.server 8000
# then open http://localhost:8000
```

## Deploy

Any of these work without changes:

- **Netlify Drop:** drag the folder onto app.netlify.com/drop.
- **GitHub Pages:** push the folder to a repository and enable Pages.
- **Shared hosting (cPanel, etc.):** upload the folder contents to `public_html`.
- **Domain:** point your domain's DNS to the host, then enable HTTPS (most hosts do this automatically).

## Before launch – placeholders to replace

- `index.html`: the three product cards (`href="#"`) with your real affiliate links.
- `index.html`: `hello@example.com` (contact section and privacy page) with your real email.
- `privacy.html`: `[DATE]` and the ad network details in section 2. Have the policy reviewed by a professional.
- `index.html`: the ad slot (`.ad-slot`) with your ad network's code once approved.
- Add a `robots.txt` and `sitemap.xml` after you have a final domain.

## Customising

- **Colours:** each theme is a block in `style.css` (`[data-theme="..."]`). Deep Violet, Green and Ocean Blue also use a texture from `assets/` as the page background. The default theme is Saffron (`[data-theme="saffron"]`, set on the `<html>` tag in `index.html`). Classic is the unnamed `:root` block and can be chosen from the menu.
- **Counter settings:** the bead count (108) and the storage key are at the top of `script.js`.
- **Logo:** replace `assets/logo.png` and keep the same filename, or update the `src` in `index.html`.

## Saved data

The counter, mantra, theme and vibration settings are stored in the visitor's browser (localStorage) under the keys `chantingRoomCounter` and `chantingRoomTheme`. Nothing is sent to a server.

## Blog and About

- **About:** the About card sits at the bottom of the page. The "About" links in the header, phone tab strip and footer, and the "Read more" button, all open the About popup. Edit the popup text in `index.html` (the `aboutModal` block). Replace the bracketed placeholder paragraph with your own story.
- **Blog** (`#blog`): three sample post cards. Replace the titles, excerpts and "Read article" links (`href="#"`) with your real posts, or link to separate article pages once you have them.
- **Navigation:** the header shows the tabs on desktop, and a scrollable tab strip under the header on phones. Both link to the same sections, so add or remove a tab in both places.

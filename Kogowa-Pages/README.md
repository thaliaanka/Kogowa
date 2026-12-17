# Kogowa

The site pages, menu artwork, styles, scripts, and local development server are kept in this folder.

## Run locally

Install Node.js 24 or newer, then run `Start-Kogowa.cmd` from this folder. It opens the home page (`index.html`) after the server is ready. To start the server manually, run `node server.cjs` and open <http://127.0.0.1:4714/>.

The menu page loads its SVG artwork and customizer from `assets/menu/`. Use a local web server to open the site; direct `file://` opening blocks those requests. The included Node server also enables persistent menu-cart storage.

## VS Code Live Server

When opening the repository root in VS Code, `.vscode/settings.json` sets the Live Server root to `Kogowa-Pages`, so the root page is `index.html`. Stop and restart Live Server to apply the setting. Choosing **Open with Live Server** on `menu.html` will intentionally open the menu instead.

## Pages and assets

- `index.html`: Kogowa home page.
- `menu.html`: interactive menu and custom order builder.
- `sweets.html`: macaron flavors and assorted sweet boxes.
- `about.html`, `contact.html`, `reservation.html`, `login.html`, `register.html`: additional pages.
- `css/`: shared site styles, fonts, and menu styles.
- `js/`: shared site interactions and menu/cart interactions.
- `assets/images/`: site photography and fonts.
- `assets/menu/`: SVG artwork used by the menu and order builder.
- `server.cjs`: local-only web server and menu cart storage.

The contact form opens an email draft in the visitor’s email app. The account, newsletter, and reservation forms are front-end prototypes; they do not send or save submissions.

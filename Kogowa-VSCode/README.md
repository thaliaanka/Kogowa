# Kogowa

Open this folder in VS Code with Node.js 24 installed. Press F5 or run `node server.cjs` and visit http://127.0.0.1:4714/. No dependencies to install. Use the Node server to load the artwork. Restart it after editing HTML or SVG files.

Edit menu.js, menu.css and custom.js for interactions and styling. The two SVGs contain embedded artwork. Keep their layer order intact.

The local server stores each browser's cart in kogowa.sqlite. The browser keeps a local copy and remembers selected quantities, drink sizes and the current custom order. The browser session cookie lasts 30 days. Clearing browser data disconnects the cart. This is a local development server. No payment details are collected and no orders are sent to a restaurant.
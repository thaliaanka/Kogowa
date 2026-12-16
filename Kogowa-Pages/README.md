# Kogowa – Home & About Us (frontend)

Plain HTML + CSS + JavaScript. No install, no build step.

## Open it
1. Open the `kogowa` folder in VS Code.
2. Right-click `index.html` → **Open with Live Server** (extension "Live Server"), or just double-click `index.html`.

## Files
```
index.html        Home page
about.html        About Us page
login.html        Sign In page (opened by the account icon in the nav)
register.html     Register page
reservation.html  Reservation page
css/style.css     All styles (desktop = 1440px Figma frame, + tablet/mobile)
css/fonts.css     Local fonts (Luckiest Guy + Poppins, in assets/fonts)
js/main.js        Swipe carousel, qty +/- , add-to-cart toast, mobile menu, scroll animations
assets/images/    Images
```

## Sizing
At 1440px wide, `1rem = 10px`, so a Figma value of 58px is `5.8rem` in the CSS.
The layout scales with the screen width on desktop. Below 1024px it switches to a stacked tablet/mobile layout.

## Colors
| Name   | Hex       |
|--------|-----------|
| Navy   | `#233B77` |
| Yellow | `#FFB506` |
| Red    | `#C3292B` |

## Images
- **Original images from the Figma file:** logo, both heroes, all mascots and review avatars,
  Oh My Kogo photo, corndog plate, fries, the three sauces, telephone, map.
- **Other carousel photos** are free Pexels stock photos (free to use, no attribution required):
  pexels.com/photo/13237564, 41076389, 9304021, 4676409. Replace them with your own product
  photos anytime (same file names; around 1600×830 works well).

## Sign In / Register
Front-end only: the forms check that every field is filled in correctly, show a welcome
message and go back to the Home page. Nothing is sent or saved. Connecting them to a real
account system needs a backend, which isn't part of this project.

## Reservation page
- `reservation.html`: hero ("Save my spot!", Order Now opens Lets Cook!, the same place as the nav link), the booking form (Name, Surname, Phone, Branch, Event/A Visit, Time, Email, Guests stepper, Book Now) with the photo, and the "Back to the Top" outro.
- Every "Reservation" link in the nav and footer opens this page. Booking is front-end only: the form is checked and a confirmation pops up, nothing is sent or saved.
- "Hungry?" and "Create yours now!" open the Home page at the top.

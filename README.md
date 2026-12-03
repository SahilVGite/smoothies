# smoothies

Static multi-page brand website: React, Vite, Tailwind CSS, GSAP, Lenis and Three.js.

```
npm run dev       # local development
npm run build     # production build into dist/
npm run preview   # serve the production build
```

## Pages

| Route | Page |
| --- | --- |
| `/` | Themed hero slider, pinned 3D spin showcase, blending story, horizontal lineup, moods |
| `/drinks` | Filterable, sortable drink listing |
| `/drinks/:id` | Product page with draggable 3D cup and customiser |
| `/menu` | Smoothies, bowls and boosts |
| `/story` | Brand story, stacking chapters, 3D carousel |
| `/checkout` | Cart review, pickup form, confirmation |

## Where to edit

| What | File |
| --- | --- |
| Drinks, prices, copy, colour themes, options | `src/data/flavors.js` |
| 3D cup model | `src/three/cup.js` |
| 3D ingredients | `src/three/ingredients.js` |
| Add-to-cart jump animation | `src/lib/fly.js` |
| Page transition | `src/components/Transition.jsx` |
| Loading screen | `src/components/Preloader.jsx` |

## Before launch

- Replace the sample prices, nutrition values, story copy, opening hours and street address.
- Checkout is a front-end demo: orders are not sent anywhere and no payment is taken. The cart is kept in the browser's local storage.
- The site uses clean URLs, so the host must serve `index.html` for unknown paths.

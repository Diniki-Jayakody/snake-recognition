# Snake recognition page

React + Vite page: choose a photo, send it to the snake identification API, and see the result.

```powershell
npm install
npm run dev          # http://localhost:5173
```

The API address comes from `VITE_API_URL` (default `http://localhost:5000`). To change it, copy
`.env.example` to `.env.local`. The value is fixed at build time.

| Command | Purpose |
|---|---|
| `npm run lint` | ESLint |
| `npm test` | Vitest |
| `npm run build` | Production build in `dist/` |

`src/api.js` talks to the API, `src/firstAid.js` holds the first-aid text and `src/App.jsx` is the page.

## First-aid text

Checked on 27 December 2026 against:

- WHO, first aid for snakebites:
  <https://www.who.int/teams/control-of-neglected-tropical-diseases/snakebite-envenoming/treatment>
- NHS, snake bites: <https://www.nhs.uk/conditions/snake-bites/>
- CDC/NIOSH, venomous snakes: <https://www.cdc.gov/niosh/outdoor-workers/about/venomous-snakes.html>
- 1990 Suwa Seriya ambulance service: <https://www.1990.lk/about-us/>

| Earlier text | Now | Reason |
|---|---|---|
| Hospital not mentioned as a step | First step, with the ambulance number | WHO: transport without delay |
| "Show the snake to a doctor" | Do not catch, kill or touch it; photo from a safe distance only | CDC, NHS |
| No word on tourniquets, cutting or sucking | Added as things not to do | WHO |
| No word on splinting, carrying, recovery position | Added | WHO |
| Loosen clothing "to improve circulation" | Remove tight items because of swelling | WHO |
| Avoid king coconut and coconut water | Removed | Not found in these sources |
| Wash the wound | Removed | CDC advises it, the WHO box does not list it; it must not delay transport |
| Paracetamol yes; aspirin and alcohol no | Kept, ibuprofen added | WHO (paracetamol), NHS, CDC |

The text was not reviewed by a doctor. This should be done before anyone uses the page.
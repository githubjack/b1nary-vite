# Binary — b1nary.xyz

React 19, TypeScript, Vite and React Router. The design reference is `Design.md`, `MOTION.md` and the spec sheets in `Binary-Hola-AB-master.xlsx`, in the `references` folder beside this repo.

```bash
npm install
npm run dev      # local site
npm run build    # type-check and build to dist/
npm run lint
```

## Structure

```
index.html              theme and page set before first paint; hidden forms for Netlify
public/mockups/         the five live mockups the Work page opens in a window
src/
  App.tsx               routes and the shared frame (nav, footer, cursor)
  pages/                one file per route; <page>.css only for styles shared by that page's sections
  components/
    shared/             Nav, Footer, Button, SectionHead, SplitText, Reveal, Marquee …
    index/ about/ work/ services/ contact/
                        one folder per section, with its own CSS, data and hooks
  assets/
    css/tokens.css      every design token, light and dark
    css/shared/         styles used by more than one page, loaded in the order set in css/index.css
    ts/                 shared hooks and helpers; site.ts holds links, email and page titles
    fonts/ images/ video/
```

## Where to change things

- **Links, email, social URLs, page titles, nav sections:** `src/assets/ts/site.ts`
- **Projects:** `src/components/work/WorkProjectList/projects.ts` and `src/components/about/AboutPreviousProjects/previousProjects.ts`
- **The film:** add it to `src/assets/video`, then set `FILM` in `ServicesFilm.tsx`
- **Forms:** sent to Netlify Forms. A field added to `ContactForm.tsx` or `ServicesJournal.tsx` must also be added to the hidden form in `index.html`.

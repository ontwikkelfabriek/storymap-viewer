# Storymap Viewer

A small React page that shows ArcGIS StoryMaps one after another in an iframe, with a side menu and Previous/Next ("Vorige"/"Volgende") buttons. It is embedded in the Waddenland hub: https://waddenland-2-rug.hub.arcgis.com/pages/storymaps

Live site (GitHub Pages): https://ontwikkelfabriek.github.io/storymap-viewer/

Originally built in Replit; moved here on 11 Dec 2026.

## Menu addresses

The last part of the address picks the menu. Without one, `urban-rural-gradient` is shown.

| Menu | Address |
|---|---|
| urban-rural-gradient | https://ontwikkelfabriek.github.io/storymap-viewer/urban-rural-gradient |
| landscapes-in-global-perspective | https://ontwikkelfabriek.github.io/storymap-viewer/landscapes-in-global-perspective |
| alternate | https://ontwikkelfabriek.github.io/storymap-viewer/alternate |
| vuurtoren | https://ontwikkelfabriek.github.io/storymap-viewer/vuurtoren |
| wadlopen | https://ontwikkelfabriek.github.io/storymap-viewer/wadlopen |
| mobiliteit | https://ontwikkelfabriek.github.io/storymap-viewer/mobiliteit |
| grasduinen | https://ontwikkelfabriek.github.io/storymap-viewer/grasduinen |
| dredging | https://ontwikkelfabriek.github.io/storymap-viewer/dredging |

## Changing a menu

All menus, sections, story titles and links are in [`src/data/menus.ts`](src/data/menus.ts).

- Change a title or link: edit the `label` or `url` of an item.
- Add a story: add `{ label: "...", url: "..." }` to a section's `items`.
- Add a menu: add a new key (e.g. `"my-menu": [ ... ]`); its address becomes `.../storymap-viewer/my-menu`.

You can edit the file on GitHub (pencil icon) and commit to `main`. Every push to `main` rebuilds and publishes the site in about a minute (see the Actions tab).

## How the hosting works

- `.github/workflows/pages.yml` builds with Vite and publishes `dist/` to GitHub Pages.
- The site lives under `/storymap-viewer/` (`base` in `vite.config.ts`).
- Menu addresses are not real files, so the build copies `index.html` to `404.html`; GitHub Pages serves that for them and the page reads the menu from the address. (The server's status code is 404 underneath; browsers and iframes show the page normally.)

## Run locally

Needs Node 20 or newer.

```bash
npm install
npm run dev      # http://localhost:5173/storymap-viewer/
npm run build    # output in dist/
```

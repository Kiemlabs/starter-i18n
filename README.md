# Day Return

A fictional Belgian walking guide with a language picker, three translated
homepages and two city walks. Kiem renders all nine pages at build time.
Node handles the redirect policy. The pages need zero browser JavaScript.

Use Node.js 22.18 or newer with npm. From a clone or template, run

```sh
npm ci
npm run dev
```

Open Ghent in Dutch and choose French. The switcher keeps the same trip at
`/nl/steden/gent/`, `/fr/villes/gand/` and `/en/cities/ghent/`. Bruges only
has Dutch and English editions. The switcher omits the unpublished option
and the trip page explains why. The language picker stays reachable from
the footer. The root is the default destination for the homepage group.

## Adapt the guide

- Edit the local dictionaries and trip editions in `src/trips.ts`. Stable
  trip IDs connect the translations. A missing edition has no route, alternate
  link or sitemap entry. Each localised date uses UTC for consistent builds.
- The templates use Kiem's existing `paths()` and `load()` hooks. The project
  owns the language rules. There is no dependency on a future i18n API.
- Replace `site` in `kiem.config.json` with your origin without a trailing slash.
  Update the legacy redirects and edit the checks in `test.mjs` to match
  any changed URLs. Use raster social images for clients without SVG support.
- Run `npm test` for link checks, SEO, the JS budget, build, alternate links,
  redirects and missing-edition checks against the generated Node handler.

For production, deploy the built `dist/` with Node and start
`node dist/server.mjs`. Serve only `dist/client/` publicly. With static hosting,
implement equivalent redirects and trailing slash rules on the host.

This starter pins [Kiem](https://kiem.build/) 0.0.1-alpha.8. MIT licensed.

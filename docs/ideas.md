# Future ideas

Parking lot, not a committed plan. Check the current code before treating an item as open work. Tarot voice playback shipped in v0.9.3–0.9.4; the 3D table shipped in v0.9.5 beta.

## Visitor features
- Add gallery titles and short descriptions so search can find works by topic.
- Let the ask bar apply gallery filters and open common tools.
- Add Tarot reading history, a shareable reading card, or a daily card.
- Add a one-click, dated resume link.
- Improve keyboard access, focus visibility, contrast, alt text, and reduced-motion support.

## Performance and design
- Create small posters and loops for video previews; load full clips on request.
- Measure mobile loading before and after code or media changes.
- Consider splitting `script.js` and `style.css` after checking current sizes and dependencies.
- Develop a short visual guide for colours, type, borders, and glow.
- Explore a light three.js hero or a 3D gallery wall with a static fallback.

## Reliability and cost
- Restrict browser-exposed API keys by site referrer and usage quota; see [`SECURITY-keys.md`](SECURITY-keys.md).
- Consider moving AI requests behind rate-limited server proxies.
- Set spending alerts for paid AI services.

## Content
- Add short making-of pages for selected projects.
- Consider a changelog page using the existing version timeline.
- Explore seasonal Tarot decks.

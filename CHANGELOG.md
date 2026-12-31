# Changelog

Versions follow [Semantic Versioning](https://semver.org). Exercise IDs do not change within a major version.

## Unreleased

- Every exercise has its own page in the viewer, such as `/exercises/push-up/`, that search engines can read. Old links with `#` lead to the new pages.
- Sitemap, link previews and video data for search engines

## 0.1.0 (2026-12-30)

- Animations for all 40 exercises, each as MP4, animated WebP and a poster
- Data for 40 exercises: muscles, equipment, instructions, tips and aliases
- `media` paths in `data/exercises.json`
- Viewer with search, filters and code examples for HTML, React, Vue, React Native and Flutter
- Typed `muscleframes` package, not on npm yet
- `npm run add-clip` and `npm run remove-clip` to publish a clip or take it back

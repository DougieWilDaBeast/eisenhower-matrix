# Eisenhower Matrix website

The public site for the app Eisenhower Matrix: To-Do List, on [Google Play](https://play.google.com/store/apps/details?id=com.willjkdouglas.eisenhower_matrix) and the [App Store](https://apps.apple.com/app/id6839258150).

Served by GitHub Pages from the `main` branch at https://willtoforge.com/eisenhower-matrix/

- `index.html`: the whole site in English (the method, a short guide, the app, questions). It is generated, see below
- `de/`, `es/`, `fr/`, `it/`, `pt/`, `nl/`, `pl/`, `tr/`, `ru/`, `id/`: the same page translated, each with its own printable PDFs
- `_i18n/`: source for all the home pages. `template.html` is the layout, `strings/<lang>.json` the text, `languages.json` the list of languages
- `eisenhower-matrix-template.pdf`, `eisenhower-matrix-template-letter.pdf`: free printable matrix, A4 and US Letter
- `blog/`: blog posts as plain HTML pages sharing `blog/blog.css`; add each new post to `blog/index.html`, `sitemap.xml` and the list on the home page
- `template/`: free printable templates page (classic matrix PDFs at the root, plus the one-week planner PDFs and preview images here); in the sitemap like blog posts
- `online/`: the free matrix tool that runs in the browser (`online.js`, `online.css`, no libraries; tasks are kept in localStorage only and never sent). English only; `preview.png` is its share image
- `backup/`: Google Drive backup guide (`backup/index.html` English, `backup/zh-TW/` Traditional Chinese), plain HTML using `blog/blog.css`; kept in the sitemap like blog posts
- `img/`: app icon and screenshots
- `sitemap.xml`: for search engines (home page entries are generated with their language alternates; blog entries are kept)

## Changing the home page

Edit `_i18n/template.html` or `_i18n/strings/en.json` (and the same key in every other language file), then run:

```
python3 _i18n/build.py          # all home pages + sitemap
python3 _i18n/build.py --pdf    # also the translated PDFs (needs node + Playwright)
```

The English page's schema.org app and FAQ data come from `_i18n/structured-data.en.json` (keep its FAQ answers in step with `en.json`). The build stops if a language file is missing a key. To add a language, add it to `languages.json` and copy `en.json` to `strings/<code>.json`. The English PDFs at the root are never regenerated. Every page links to the others with hreflang tags. Blog posts and the privacy policy stay English only.

Contact: eisenhower.mtrx@gmail.com

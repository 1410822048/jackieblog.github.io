# HenRsの小窩

Personal blog built with [Astro](https://astro.build), using the look of the
[ParticleX](https://github.com/theme-particlex/hexo-theme-particlex) Hexo theme (MIT).
Deployed on Vercel (project `jackieblog`, connected to this GitHub repo): pushing to `master` deploys
https://jackieblog.vercel.app, and pushing any other branch gives a preview URL.

## Commands

```powershell
npm install        # once
npm run dev        # local preview with live reload: http://localhost:4321
npm run build      # build into dist/
npm run check      # type-check .astro/.ts files before pushing
```

## Writing a post

Add a Markdown file to `src/content/posts/`. The file name becomes the end of the URL
(`MyPost.md` → `/2025/01/31/MyPost/`).

```markdown
---
title: "文章標題"
date: "2025-01-31"
category: "教程"
tags:
  - "React"
  - "Node.js"
---

這段會出現在首頁當摘要。

<!-- more -->

正文……
```

- Raw HTML is allowed, including the theme's extra classes (`artquote`, `game`, `stfont`, `centerP`, …).
- Code blocks (```js) are highlighted at build time with line numbers and a copy button.
- Multi-page post: one file per page, all with the same `series` and their own `part`.
  Pages after the first also get `hidden: true` so only page 1 is listed. The "1 2 3" links
  at the bottom are generated:

  ```yaml
  series: "MERN"
  part: 2
  hidden: true
  ```

- Spacing comes from CSS; no need for empty `<p>&nbsp;</p>` paragraphs.

Images go in `public/images/` and are referenced as `/images/name.webp`.

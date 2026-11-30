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
- Multi-page post: extra pages are separate files with `hidden: true` (e.g. `MERNP2.md`),
  linked with a `<div class="pagination">…</div>` block at the end of each page.

Images go in `public/images/` and are referenced as `/images/name.webp`.

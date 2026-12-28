# peterariet.com - working notes

Last updated: 2026-12-27

## What the site is

A Quartz 4.5.2 site deployed to GitHub Pages from `master` (about one minute per deploy). Two layers:

- **Homepage** (`content/index.md`, `cssclasses: [showcase]`, styles in `quartz/styles/showcase.scss`): the work first. Six titles take turns across the full screen with the name and role on them, then one featured film, six tiles of selected work, the Soda Island episodes, recognition, a short "About me" with the email address as text, and the newest Blog entries (`blogView: latest`). Experience and skills are on the About page. There are no contact buttons.
- **The opening of the homepage** (`.opening` in `content/index.md`, script `quartz/components/scripts/opening.inline.ts`): each `.opening-title` holds a picture, an upright picture for phones, and a caption with a link. To add a title, copy one block; `data-name` is the short name in the row. Every title after the first uses `data-src` and `data-srcset`, so that its picture loads only shortly before its turn. The class `lettering` is for a picture with a word in it, so that a phone does not cut the word. The time per title is `--turn` in `showcase.scss`. Pictures: `static/images/home/opening/`, 2400 px wide or the size of the original.
- **The notebook** (everything else under `content/`): case studies per title, recognitions, publications, About. The Obsidian-style side panels (explorer, graph, backlinks) are hidden until hover or the reader-mode toggle. That is intentional; do not remove them.

## Voice and facts

Site copy follows the positioning settled in the job-search project (`~/Documents/GitHub/BOJ/jobsearch-dashboard`, see `PROJECT_BRIEF.md` section 4, `data/profile.json`, and the LinkedIn copy in `materials/linkedin/2026-09-28_profile_final.json`):

- Headline (matches LinkedIn since 2026-09-28): "Producer and Technical Artist | Immersive, Game, Video and Animation Production | Real-Time 3D". The hero shows "Producer and Technical Artist" as the role and the rest as the subtitle row. Open to producer, technical producer, production manager, creative producer, and creative technologist roles.
- Studio Syro: Lead Producer, 2020 to present (confirmed 2026-09-28; 2019 was wrong), "commissioned interactive production for Meta". LinkedIn alone says "Lead Producer and Technical Artist". No founder, co-founder, or studio-head language anywhere on the site; the Studio Syro page speaks about the studio in the third person.
- Wevr: Line Producer, location-based VR, contract, Sep 2024 to Jul 2025, HTC VIVE Arts named on that line. Bullets follow the LinkedIn wording ("Coordinated", not "Managed" or "Led"). The Wevr page lists the company's earlier projects under "Wevr's earlier work" so they are not read as Peter's credits.
- Earlier roles: KWEST and Perilous Orbit (plus UF Digital Worlds on About). e-TechServices was removed.
- Eight years of experience. Never round.
- Scope facts: 5 million+ views for Tales From Soda Island; four products for Meta; Terracotta Warriors is 40 minutes, three stages, 16 delivery zones, up to 150 guests per session; Spatial Mailbox launched May 2026; River Rush live April 2026.
- No superlatives (pioneering, groundbreaking, revolutionary, cutting-edge, stunning, world-class). No em dashes. Plain words on the homepage.
- Résumé on the site is `quartz/static/Ariet_Peter_Producer_Resume_2026.pdf`, a copy of the BOJ site variant `materials/resumes/Ariet_Peter_Resume_Site_2026-09.pdf`, built from `spec_site_2026-09.json` with `ingest/resume/resume_pdf.py`. Rebuild from that spec when the facts change and keep the `Ariet_Peter_<Role>_Resume_<Year>.pdf` name.

## Layout and styling

- Custom styles live in `quartz/styles/custom.scss`. Shared blocks: `.card-grid` + `a.project-card`, `.gallery`, `.at-a-glance`, `.contact-bar`. The homepage layout has its own file, `showcase.scss`. Its pictures are in `static/images/home/`.
- Between 800 and 1200 px, with reader mode on, the grid collapses to one centered column and the explorer panel floats over the left edge on hover.
- **Blog** (`content/blog/`): one list by year that mixes posts and milestones (`quartz/components/Blog.tsx`, styles under `.blog`). The pattern comes from the Journal page of studiosyro.com. A post is a Markdown file with `date`, `kind` ("Case study" or "Note"), `description` and `image` (a path under `/static/`, also the picture of a shared link). Milestones are the `milestones:` list at the top of `content/blog/index.md`. Their pictures are 312 x 208 pixel files in `static/images/thumbs/`: `sips -s format jpeg -s formatOptions 82 -Z 370 in.png --out thumb.jpg`, then crop with `sips -c 208 312 thumb.jpg`. **This repository is public**, so a draft goes in `content/private/blog/`, which git and the build ignore; `draft: true` alone hides a post from the site but not from GitHub.
- **Pictures at full size**: a click on an article picture opens it whole (`quartz/components/Lightbox.tsx`, styles under `.lightbox`). The page shows `static/images/optimized/<path>.jpg`, and the viewer loads `static/images/full/<path>.jpg`. For a new picture, make both: `sips -s format jpeg -s formatOptions 80 -Z 1600` for the first and `sips -s format jpeg -s formatOptions 85 -Z 3840` for the second. `data-full="/static/..."` on an `<img>` names another file. The viewer handles the Escape key itself, because the search and graph panels cancel it.
- Every project page has the same order: the film or trailer directly under the title, without a heading; the lead information (`.lead-info`: what it is, who made it, and buttons to watch it); the facts list (`.at-a-glance`, two columns with the label above each fact); Overview, My role, details (features, extras, episodes), Credits, Recognition, Gallery. Leave out a section that has no content. The hashtags (`tags:`) show at the bottom of the page (`afterBody` in `quartz.layout.ts`). Credits and Recognition are markdown tables. Productions and the Studio Syro page use the large picture tiles of the homepage (`.tiles` in `showcase.scss`), and the other listing pages use `.card-grid`. Recognition pages start with the facts list. Headings that belong to this structure use sentence case, and years read "2020 to 2023". Start a new page from `content/templates/Project Template.md`. In a table, write a wikilink as `[[path\|label]]`.
- YouTube videos: write a plain `<iframe src="https://www.youtube.com/embed/ID">` in the content. The build puts a still picture with a play button in its place (`quartz/plugins/transformers/youtube.ts`, styles under `.yt-lite`), and a click loads the player (`scripts/ytlite.inline.ts`). The browser contacts YouTube only after the click. The picture is `data-poster="/static/..."` on the iframe, or else `static/images/posters/<ID>.jpg`, or else YouTube's own small still. For a new video, save `https://i.ytimg.com/vi/<ID>/maxresdefault.jpg` in `posters/`.
- Map of screenings: write `<div data-film-map="the-art-of-change"></div>` in the content. The build fills it with a world map, a map of Europe and a list (`plugins/transformers/filmMap.ts`, `util/filmMap.ts`, styles in `film-map.scss`). To add a screening, add a line to `quartz/data/the-art-of-change-screenings.json`; a new place also needs its latitude, its longitude and the side for its name. The number of countries is also written in the My role text of the page. The outlines in `static/maps/` come from Natural Earth (public domain). studiosyro.com has a copy of the data and the drawing code, so change both.
- Every page has a `description` (one sentence for search results and shared links, about 160 characters) and a `socialImage` (the picture of a shared link: a 1200 x 630 JPEG in `static/images/share/`, written as `images/share/name.jpg`). Without a `description`, the build joins words from the page into unreadable text.
- The graph in the right panel is built when it is first seen and draws only while it is seen (`mountLocalGraph` in `scripts/graph.inline.ts`).
- The film player on The Art of Change page is a frame of Studio Syro's watch page in its player-only mode (`https://studiosyro.com/the-art-of-change/watch/?embed`, style `.film-embed`). The player and the film file stay on studiosyro.com. Do not copy them here, because this repository is public.
- Head metadata (`quartz/components/Head.tsx`): "Page - Peter Ariet" titles, canonical links, Person and WebSite JSON-LD on the homepage. `content/robots.txt` lands at the site root.
- Light-mode gray is `#6e6e73` for contrast. Dark mode is handled by the theme colors in `quartz.config.ts`.

## Assets and repo hygiene

- Only referenced images live in `quartz/static/images/` (about 9 MB). Unreferenced originals are in `source-images/` (tracked, not deployed).
- `assets/` (1.8 GB legacy template incl. studio videos) is gitignored and untracked; the files stay on disk. `quartz/static/studiosyro/` likewise.
- `_archive/` holds the pre-Quartz template code and old session notes.
- Git history is still about 1 GB because of the old assets. Purging needs a history rewrite and force push; only on explicit request.

## Verify before pushing

```
npm run check
npx quartz build --serve --port 8080
```

Then screenshot desktop, tablet (830 to 1150 px), and mobile in light and dark, crawl `public/` for broken internal links, and grep `content/` for founder words, superlatives, and em dashes.

## Changelog

- **2026-12-28**: The homepage opens with six titles that take turns across the full screen (Peter chose version B), in place of the name and role above the featured film. River Rush is off the homepage for now; it stays on Productions, on Studio Syro and in the Blog timeline.
- **2026-12-27**: The Art of Change page has a map of its 30 presentations in 16 countries, and the My role section covers production, festivals and distribution, and audio.
- **2026-12-27**: First improvements from the site audit. Descriptions and share pictures for all pages, the graph draws only while it is seen, YouTube loads only after a click, and Productions and Studio Syro show the large tiles with River Rush. The Spatial Mailbox trailer shows the picture with the current name.
- **2026-12-24**: New homepage that shows the work first, in place of the recruiter one-pager. The Email, Résumé and LinkedIn buttons are gone, the Email link left the footer, and the address stands as text on the homepage and the About page.
- **2026-12-23**: Design round after a review of apple.com and echeng.com. Project information moved under the film. Small pictures in the Blog list. Type sizes, a 57px menu bar, a quiet path line and plain links on every page. Project pages no longer show a date under the title, because the facts list has it.
- **2026-12-23**: New page order, set by Peter: the film or trailer stands above the facts list, and the hashtags close the page. The two project templates match.
- **2026-12-23**: Blog page with a timeline of 34 milestones, a menu link and a homepage tile; Home left the phone menu, because the site name under it leads home. Article pictures open at full size. "Sponsored by Meta" replaces "funded and published by Meta" on the homepage and the project cards. SIGGRAPH talk date corrected to August 11, 2025. New Case Study Template, and the Blog Post Template now matches the Blog.
- **2026-12-23**: Project pages opened from a direct link no longer scroll down by themselves on a desktop. The Explorer used `scrollIntoView`, which also scrolled the page; it now scrolls only its own list (`explorer.inline.ts`).
- **2026-12-23**: One page structure across the site (see Layout and styling). The facts block is now an aligned list with one row per fact, and tables have the same style. Updated: all project and chapter pages, the Studio Syro and Wevr pages, the listing pages, the recognition pages, the SIGGRAPH paper page, and the project template.
- **2026-12-23**: The Art of Change page: the film itself plays on the page (Studio Syro's IMM web player in a frame, with Enter VR in a headset and the 360 version on a phone), links to the film on studiosyro.com, YouTube and Meta Quest, a My role section, the full credits and awards from the film's release sheet, two more stills, and descriptions for all stills. The `?embed` mode is live on studiosyro.com since 2026-12-27.
- **2026-09-30**: SIGGRAPH 2025 talk recording (YouTube `_g4QYLGeNAc`) embedded on the Creating a Universe from Scratch page, linked from Publications and the SIGGRAPH Spatial Storytelling 2025 recognition page.
- **2026-09-28**: Matched the site to the updated LinkedIn profile. New headline and tab title; Studio Syro 2020 to present; Wevr as a Sep 2024 to Jul 2025 contract with the LinkedIn bullets on home, About, Wevr, and Terracotta Warriors; new open-to line; e-TechServices removed and KWEST reworded; Studio Syro page rewritten in the third person; Wevr page's older projects relabeled "Wevr's earlier work" (Matrix listed as prototypes, per wevr.com/wevrtenyears) and superlatives removed. Résumé PDF rebuilt with phone, visible LinkedIn URL, and the same facts.
- **2026-09-05**: Click-to-load YouTube posters site-wide (no YouTube chrome on the poster, 3 to 6 MB less per page). Studio Syro logo on its page reduced to 400 px (300 px on mobile).
- **2026-09-04**: Tablet-width centering, hero photo centered, text links on one baseline. npm audit taken from 14 findings to 0 (lockfile rebuilt, sharp 0.35, toml 5, xmldom override to 0.9.12).
- **2026-09-03**: Recruiter one-pager homepage. Copy aligned to the BOJ positioning across all pages. About page rewritten. Spatial Mailbox updated to launch. SIGGRAPH 2023 VR Theater (Nyssa) added. Fixed duplicate titles and H1s, placeholder dates, four dead links, og:image type, empty 404 rail, contrast, Productions grid, galleries. SEO: JSON-LD, canonical, descriptions, robots.txt. Deploy artifact 108 MB to 16 MB.
- **2026-07-13**: Studio Syro static payload cut from deploys. Mobile nav and type scale fixes.

## Open items

- Blog: Peter writes the first case study. When it goes out, change the introduction and `description` in `content/blog/index.md` so that they name the case studies again.
- Studio Syro Wikipedia article as a side project: gather independent coverage, create Wikidata items, submit through Articles for Creation with a conflict-of-interest disclosure. Founding year: 2020 (Peter confirmed his Studio Syro start as Jan 2020 on 2026-09-28, matching the VIEW article).
- The 2025 résumé PDF is still deployed but unlinked; remove when old links no longer matter.
- Decide the public email (gmail on the site, studiosyro.com in correspondence).

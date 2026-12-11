# kkthrrn.github.io — portfolio of Kateryna (KKTHRRN)

Astro + React islands + TypeScript, GSAP + Lenis. Static build, deployed to GitHub Pages by `.github/workflows/deploy.yml`.

```bash
npm install
npm run dev      # http://localhost:4321
npm run build    # astro check + build → dist/
```

- Works live in `src/content/work/*.md` — a new project is a new file.
- Scroll previews are real full-page screenshots in `public/previews/` (`<slug>-d.jpg` 900px wide, `<slug>-m.jpg` 360px wide).
- Demos are built copies in `public/demos/<slug>/` (sources: `../demos/morning-grain`, `C:\Katya\fiverr\DEMOS\arcana`, `C:\Katya\fiverr\DEMOS\habit-app`).
- Brief form: set the `FORMSPREE_ID` repository variable to receive briefs by Formspree; without it the form opens the visitor's email app with the brief filled in.

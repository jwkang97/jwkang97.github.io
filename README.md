# Jiwon Kang — Personal Academic Website (`v1.0.1`)

- **Live Website**: [https://jwkang97.github.io](https://jwkang97.github.io)
- **Current Release**: **`v1.0.1`** (`2026-12-22`, Git tag `v1.0.1`; baseline snapshot `v1.0` / `backup-v1.0`)
- **Author**: **Jiwon Kang** (Ph.D. Candidate, School of Electrical Engineering, KAIST — [JLAB Nano Optics](https://janglab.org/team.html))

---

## Site Architecture

Zero-build, high-performance static academic website (`HTML5` / `CSS3` / `Vanilla JS` + instant client-side SPA prefetch router):

| Page | Title | Contents |
| :--- | :--- | :--- |
| `index.html` | `Jiwon Kang \| PhD Student at KAIST \| Metasurfaces \| Nanophotonics` | Profile hero, research focus quick-links, expandable news, and selected highlights |
| `cv.html` | `Jiwon Kang \| CV` | Editorial timeline (`Education`, `Professional Experience`), `Teaching Experience`, `Academic Service`, `References`, and `CV_2701` PDF download |
| `research.html` | `Jiwon Kang \| Research` | Research philosophy, `01 Research Topics` / `02 Expertise` interactive filter, 2×2 scientific artwork showcase with split detail & linked publications view, and categorized `Technical Expertise` |
| `achievements.html` | `Jiwon Kang \| Achievements` | 5 interactive colored stat filters and year-grouped `Journal Articles` (with DOI, hosted PDF/SI, interactive video viewer, and BibTeX copy), `Proceedings & Presentations`, and `Patents` |
| `honors.html` | `Jiwon Kang \| Honors` | Fellowships, awards, academic distinctions, and zoomable 6-certificate gallery |
| `contact.html` | `Jiwon Kang \| Contact Information` | Direct email copy, KAIST E3-2 office address with embedded dark-mode map, and academic profile cards |

---

## Asset & Backup Layout

- `assets/css/style.css` — Dark photonics editorial stylesheet (`?v=YYYYMMDD-N` cache-buster)
- `assets/js/main.js` — Zero-flash SPA router, sliding nav pill, scroll progress bar, 2×2 Research showcase modal/outside-click controller, Achievements filter, BibTeX/email toast copy, image & video lightboxes
- `assets/img/` — Profile portrait (`prof_pic.jpg`), handwritten signature mask (`signature_mask.png`), social preview card (`og_card.jpg`), 4 scientific research artworks (`research/`), 8 real publication figures/covers (`papers/`), and 6 award certificates (`awards/`)
- `assets/pdf/` — Web CV (`CV_Jiwon_Kang_2701.pdf`), 15 paper & SI PDFs (`papers/`), and M.S./B.S. theses (`theses/`)
- `assets/video/` — Supplementary video (`2023_NanoToday_Kang_SV.mp4`)
- `backup/cv_2701_source.html` — Portable print-ready HTML source for regenerating `CV_Jiwon_Kang_2701.pdf`

---

## Versioning Policy (`v1.0` Baseline → Future Updates)

Starting from **`v1.0` (`2026-12-21`)**, all future updates follow explicit version bumps recorded in [`CHANGELOG.md`](CHANGELOG.md) and Git tags:

1. **Minor content / feature updates (`v1.1`, `v1.2`, ...)**:
   - New journal publications, updated cover art (e.g., official *ACS Photonics* cover & issue numbers), new conference talks (e.g., post-conference *TPS 2027* talk title), new awards, or refreshed CV (`CV_27XX`).
2. **Patch fixes (`v1.0.1`, `v1.1.1`, ...)**:
   - Typo fixes, metadata tweaks, or styling refinements.
3. **Release checklist for each version bump**:
   - Bump `<meta name="release" content="vX.Y" />` and CSS/JS cache-buster `?v=YYYYMMDD-N` across all 6 HTML files.
   - Update `<lastmod>` in `sitemap.xml` and record changes in `CHANGELOG.md`.
   - Commit to `main`, create annotated Git tag `vX.Y` (`git tag -a vX.Y -m "Release vX.Y"`), push `main` + `--tags`, and refresh offline ZIP backup.

# Han Yuan — Academic website

GitHub Pages / Jekyll source for https://han-yuan-med.github.io/.

## Deploy

Copy the contents of this directory to the root of the existing repository. Keep the existing `.git` directory and restore your original `files/` directory, including all PDF files and `files/travel/` photographs. Preserve exact filenames (including case and spaces). Commit and push to the branch selected in GitHub Settings → Pages. The repository uses the existing Jekyll setup; no npm build is required for the supplied assets.

## Update content

- About, education, services and news: `_pages/about.md`.
- Publications: `_pages/publications.md`; existing individual detail pages remain in `_publications/`.
- Travel introduction: `_pages/travel.md`; edit destination, city and image path in `_data/travel.yml`.
- Upload images and papers into `files/` at their original paths.
- Profile and contact links: `_config.yml`; profile photo and panda logo are in `images/`.
- Navigation: `_data/navigation.yml`; About is built into `_includes/masthead.html`.
- Theme styling and behavior: `assets/css/modern.css`, `assets/js/modern.js`.
- Footer: `_includes/footer.html`; the copyright year updates on each Jekyll build.

The About profile stays visible; Publications has no profile sidebar. The Contact page and template sitemap page have been removed. The machine-readable sitemap plugin is retained for search indexing.

The original theme license is retained in `LICENSE`.

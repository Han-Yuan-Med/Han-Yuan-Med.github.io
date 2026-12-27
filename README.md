# Han's Academic Page — quiet academic edition

## Deploy
Extract the ZIP into the root of the existing GitHub Pages repository. Preserve or restore the contents of `files/` from your backup. Commit and push to the branch already used by GitHub Pages. No new packages, build commands, or services are needed.

## Update the website
- Biography, academic training, professional services, and news: `_pages/about.md`.
- Publications: `_pages/publications.md` (existing Markdown structure; search, year, and area options update automatically).
- Contact: `_pages/contact.md`.
- Site settings and profile: `_config.yml` (unchanged).
- Header navigation: `_data/navigation.yml`.
- Design: `assets/css/modern.css`.

## Update the Travel page
The gallery is at `/travel/`. Its introduction is in `_pages/travel.md` and its photograph list is in `_data/travel.yml`. Restore your original fourteen photographs to their existing paths in `files/travel/`. The gallery always generates image URLs from those paths. If a file cannot be loaded, it displays a neutral unavailable message instead of a broken image. Click any photograph to open the original full-size file.

To add a new photo, upload it to `files/travel/`, then append one entry to `_data/travel.yml`:

```yaml
- destination: My favorite destination
  image: /files/travel/my-photo.jpg
  city: "City, Country"
```

Only the destination and city are displayed. Unknown cities can be left blank; edit the existing descriptive destination names to the actual place names as needed. Optional `alt` provides a more descriptive accessible image label. The gallery follows the YAML entry order. The original travel links in the biography are unchanged.

The header uses your original panda image `images/android-chrome-192x192.png`. The profile photo remains `images/Han.png`.

# Credit Employee Directory

Enterprise credit employee directory dashboard synced live with Google Sheets.

## Local Development

```bash
npm install
npm run dev
```

## Production Build

```bash
npm run build
```

## GitHub Pages Deployment

This repository includes `.github/workflows/static.yml` configured with relative Vite base paths (`base: './'`) and `.nojekyll` so it deploys cleanly to any GitHub Pages URL:

1. Push this repository to GitHub (`main` or `master` branch).
2. In your GitHub repository, open **Settings -> Pages**.
3. Under **Build and deployment -> Source**, select **GitHub Actions** (do **not** choose `Deploy from a branch -> main / (root)`, which serves unbuilt source files and causes a blank page).
4. The workflow will automatically install dependencies, build `dist/`, and publish your site to GitHub Pages.

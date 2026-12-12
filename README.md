# Emnity Client website

Static download site for Emnity Client. No build step.

## Edit download links
Open `config.js` and paste your installer URLs (GitHub Releases recommended) plus Discord/X/YouTube links.

## Deploy on Render
1. In Render: New > Blueprint (or New > Static Site) and pick this repo.
2. Static Site settings: Build command = (leave empty), Publish directory = `.`
3. Every push to `main` redeploys automatically.

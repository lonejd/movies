# Northlight

A single-film screening page. React, Vite, and plain CSS.

## Run

```bash
npm install
npm run dev
```

## Swap the film

Edit `src/config/videoConfig.js`. Put the new MP4 in `public/videos/` and the poster in `public/images/`, then point `videoUrl` and `posterUrl` at those files. The player, title, and description all read from that config.

The featured film is served from `public/videos/jailer-2.mp4`.

# Adding a blog post

1. Create `public/blog/<slug>.md` using a lowercase, hyphenated slug.
2. Add a `content-card` for the post to `pages/blog.html` with `href="/personal-website/blog/<slug>/"`,
   a `title` slot, a `subtitle` slot (reading time), and a `text` slot (description).
3. Run `pnpm dev` and visit
   `http://localhost:5173/personal-website/blog/<slug>/`.

Vite renders the Markdown into a standalone HTML page at build time. The development server
generates the same route locally; the browser does not fetch or render Markdown at runtime.

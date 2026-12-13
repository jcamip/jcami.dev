This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Project Wall media

The "Selected Projects" wall on the home page ([src/components/ProjectWall.tsx](src/components/ProjectWall.tsx)) renders every entry in [src/data/projects.ts](src/data/projects.ts), in array order.

### Adding a project

1. Create `public/projects/<id>/` with:
   - `cover.webp`: 1920×1200 screenshot (1.6:1, the wall's media ratio)
   - `preview.mp4`: 1280×800 H.264, 30fps, no audio, 6–12s, `+faststart`
   - `preview.webm` (optional): the same clip as VP9, used first when the browser supports it
2. Add an entry to `PROJECTS` with `id`, `title`, `category`, `description`, `websiteUrl`, `coverImage`, `previewVideo`, `webmSource` and `imageAlt`. Optional fields:
   - `mobileCoverImage` / `mobilePreviewVideo`: a different crop below 768px
   - `layoutVariant: "wide"`: the card spans the full grid row

No component changes are needed. The home page JSON-LD and `/llms.txt` pick the entry up automatically.

### Capturing media

- **Viewport.** Capture the live site at a 1440×900 browser viewport, which is already 1.6:1, so nothing gets cropped.
- **Cover.** Take a 2× screenshot (2880×1800) once the intro animations have finished, then downscale it to 1920×1200 WebP at quality ≈82.
- **Make the cover match the video.** The cover should match the video's first frame: on hover the cover cuts to the video, and on leave it fades back over the rewound first frame.
- **Recording.** Start at the top, hold about 1s, ease-scroll down through the best sections over about 5s, hold, then ease back to the top and hold. The last frame then matches the first, so the loop is seamless.
- **Encode:**

  ```bash
  ffmpeg -i capture.mov -vf "fps=30,scale=1280:800:flags=lanczos,format=yuv420p" -an \
    -c:v libx264 -preset slow -crf 26 -movflags +faststart preview.mp4
  ffmpeg -i capture.mov -vf "fps=30,scale=1280:800:flags=lanczos,format=yuv420p" -an \
    -c:v libvpx-vp9 -crf 38 -b:v 0 -row-mt 1 preview.webm
  ```

### Playback behavior

Previews play on mouse hover or keyboard focus, and only on devices with a fine pointer that can hover. Touch devices and `prefers-reduced-motion` users see the static cover and never download video. Previews stay unarmed until a card is within 600px of the viewport. After that, only video metadata is fetched until hover.

## Contact form

The contact form ([src/components/ContactForm.tsx](src/components/ContactForm.tsx)) submits to
[src/app/api/contact/route.ts](src/app/api/contact/route.ts), which sends the message to
`hello@jcami.dev` via [Resend](https://resend.com).

Email sending is configured in the Resend dashboard, not in this repo:

1. Verify the `jcami.dev` domain under [resend.com/domains](https://resend.com/domains) (adds SPF/DKIM DNS records).
2. Create an API key under [resend.com/api-keys](https://resend.com/api-keys).
3. Set it locally in `.env.local` (gitignored) and in your host's env vars for production — see `.env.example`:

   ```bash
   RESEND_API_KEY=re_...
   ```

Without a verified domain, Resend will only deliver from its shared `onboarding@resend.dev` address to the account's own email — useful for testing before DNS propagates.

## SEO and search verification

The site's canonical origin, metadata, structured data, sitemap, `robots.txt`,
and supplemental `llms.txt` are generated from
[`src/config/site.ts`](src/config/site.ts). Set these variables in the
production hosting environment:

```bash
NEXT_PUBLIC_SITE_URL=https://jcami.dev
GOOGLE_SITE_VERIFICATION=
BING_SITE_VERIFICATION=
```

`NEXT_PUBLIC_SITE_URL` must be the public HTTPS origin without a path. The
production-safe fallback is `https://jcami.dev`; localhost values are rejected
during production builds. Google and Bing verification values are optional and
are emitted only when configured.

After deployment, verify `/robots.txt`, `/sitemap.xml`, and `/llms.txt`, then
submit `https://jcami.dev/sitemap.xml` in Google Search Console and Bing
Webmaster Tools. If a CDN or WAF is enabled, ensure it does not challenge or
block Googlebot, Bingbot, OAI-SearchBot, or PerplexityBot on public routes.

`llms.txt` is an experimental navigation aid. It supplements, but does not
replace, normal HTML crawlability, metadata, structured data, and the sitemap;
it does not guarantee ranking or citation by any search or answer engine.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

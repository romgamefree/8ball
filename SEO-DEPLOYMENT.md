# SEO deployment checklist

The preferred production URL is `https://8ball-3b7.pages.dev/` on Cloudflare Pages. Deploy the repository root as the static asset directory. If the production domain changes, update the canonical, social metadata, sitemap and robots.txt together.

1. After deployment, verify HTTPS and that the legacy `/game.html` and `/game` paths redirect to the homepage. Cloudflare Pages normally redirects `/index.html` to `/` automatically. Avoid redirect chains.
2. Verify the canonical and social images resolve to the preferred HTTPS host. Cloudflare preview deployments should not be submitted for indexing.
3. Verify `sitemap.xml` and `robots.txt` are publicly accessible and submit the sitemap in Search Console.
4. Ensure `robots.txt`, the homepage, `play.html`, scripts, styles, fonts and images return HTTP 200 to crawlers. Do not block `play.html` in robots.txt: its noindex tag needs to be crawlable. Confirm the game loads on mobile and desktop over HTTPS.
5. Add the actual operator's identity and contact information. Review privacy wording against the deployed host's logs, cookies, analytics and advertising. Verify rights to game code, branding and artwork.
6. Test the live homepage with Search Console URL Inspection, Google's Rich Results Test, and PageSpeed Insights on mobile. Check rendered content, canonical selection, indexing, image preview, Core Web Vitals and browser console errors. Structured data does not guarantee a rich result; do not add invented ratings or reviews.

Cloudflare Pages applies `_redirects` to static assets, not Pages Functions. Configure any additional host-level redirects in Cloudflare if a custom domain is added. Measure caching and compression on the deployed site; do not cache HTML indefinitely.

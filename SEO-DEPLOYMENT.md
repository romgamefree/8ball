# SEO deployment checklist

The repository does not identify the public domain or hosting platform. Complete these steps for the real deployment; do not publish placeholder URLs.

1. Serve `index.html` at the preferred HTTPS URL. Redirect HTTP to HTTPS, the non-preferred host to the preferred host, and `/index.html` to the homepage with server-side 301 or 308 redirects. If `/game.html` was previously published, redirect that legacy URL at the server as well. Preserve any deployment base path and avoid redirect chains.
2. Replace the relative canonical in `index.html` with the absolute preferred homepage URL. Set `og:url`, `og:image`, and `twitter:image` to publicly accessible absolute HTTPS URLs. Keep the same preferred URL in redirects and sitemap.
3. Create `sitemap.xml` with the absolute canonical homepage URL and add its absolute URL to `robots.txt`. Include only indexable canonical pages that return HTTP 200. Submit it in Search Console.
4. Ensure `robots.txt`, the homepage, `play.html`, scripts, styles, fonts and images return HTTP 200 to crawlers. Do not block `play.html` in robots.txt: its noindex tag needs to be crawlable. Confirm the game loads on mobile and desktop over HTTPS.
5. Add the actual operator's identity and contact information. Review privacy wording against the deployed host's logs, cookies, analytics and advertising. Verify rights to game code, branding and artwork.
6. Test the live homepage with Search Console URL Inspection, Google's Rich Results Test, and PageSpeed Insights on mobile. Check rendered content, canonical selection, indexing, image preview, Core Web Vitals and browser console errors. Structured data does not guarantee a rich result; do not add invented ratings or reviews.

If the site is hosted under a subdirectory, set all redirects, canonical and sitemap URLs to that subdirectory rather than the domain root. Configure caching and compression according to the actual host and measure their effect; do not cache HTML indefinitely.

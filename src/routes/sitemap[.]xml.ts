import { createFileRoute } from "@tanstack/react-router";
import { getRouterInstance } from "@tanstack/react-start";
import { BLOG_POSTS } from "@/lib/blog";
import { sitemapStaticPaths, sitemapXML, type SitemapEntry } from "@/lib/sitemap";

// Canonical host: the apex domain redirects here.
const BASE_URL = "https://www.legalnoticeboard.com";

export const Route = createFileRoute("/sitemap.xml")({
  staticData: { sitemap: false },
  server: {
    handlers: {
      GET: async () => {
        if (!BASE_URL) {
          return new Response("Sitemap domain not configured", {
            status: 503,
            headers: { "Cache-Control": "no-store" },
          });
        }
        const router = await getRouterInstance();
        const entries: SitemapEntry[] = sitemapStaticPaths(router).map((path) => ({ path }));
        // The Notice Journal: every guide is a static article at /blog/<slug>.
        for (const post of BLOG_POSTS) {
          entries.push({ path: `/blog/${post.slug}`, lastmod: post.date });
        }
        const blogLastmod = BLOG_POSTS.reduce(
          (latest, post) => (post.date > latest ? post.date : latest),
          "",
        );
        const blogEntry = entries.find((entry) => entry.path.replace(/\/$/, "") === "/blog");
        if (blogEntry && blogLastmod) blogEntry.lastmod = blogLastmod;
        // Individual notice pages (/notices/$noticeId) are excluded while the
        // portal shows sample notices; include them once real notices are published.
        if (entries.length === 0) {
          return new Response(
            'No pages are included in this sitemap. Check route decisions and ancestor exclusions. Setting "exclude-subtree" on the root excludes the entire site.',
            { status: 404, headers: { "Cache-Control": "no-store" } },
          );
        }
        return new Response(sitemapXML(BASE_URL, entries), {
          headers: { "Content-Type": "application/xml", "Cache-Control": "public, max-age=3600" },
        });
      },
    },
  },
});

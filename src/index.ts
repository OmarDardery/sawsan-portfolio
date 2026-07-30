/**
 * Dev/preview server.
 *
 * In production the site is a static deploy on Vercel (see vercel.json) — this
 * server exists so `bun dev` resolves media at the same `/media/...` paths the
 * deploy uses, since `bun build` does not touch `public/`.
 */

import { serve } from "bun";
import { join, normalize } from "node:path";

import index from "./index.html";

const PUBLIC = join(import.meta.dir, "../public");

/** Serves a file from public/, refusing anything that escapes the directory. */
async function servePublic(pathname: string): Promise<Response> {
  const resolved = join(PUBLIC, normalize(decodeURIComponent(pathname)));
  if (!resolved.startsWith(PUBLIC)) {
    return new Response("Forbidden", { status: 403 });
  }

  const file = Bun.file(resolved);
  if (!(await file.exists())) {
    return new Response("Not found", { status: 404 });
  }

  return new Response(file, {
    headers: {
      // Matches the deploy: derivative filenames carry their width, so a given
      // URL's bytes never change and are safe to cache hard.
      "Cache-Control": pathname.startsWith("/media/")
        ? "public, max-age=31536000, immutable"
        : "public, max-age=3600",
    },
  });
}

const server = serve({
  routes: {
    "/media/*": req => servePublic(new URL(req.url).pathname),

    // Everything else is the SPA; React Router resolves the path client-side.
    "/*": index,
  },

  development: process.env.NODE_ENV !== "production" && {
    hmr: true,
    console: true,
  },
});

console.log(`🚀 Server running at ${server.url}`);

import type { NextConfig } from "next";

// The Express server: Render in production (set on Vercel), localhost:4000 in development (.env.local).
const API_SERVER = process.env.NEXT_PUBLIC_HTTP_SERVER || "http://localhost:4000";

const nextConfig: NextConfig = {
  // The Kambaz client sends every API call to this site's own /api/..., and this rewrite passes it on
  // to the Express server. The browser only ever talks to one site, so the session cookie the server
  // sets counts as first-party. When the browser talked to Render directly, the cookie was
  // third-party, and browsers that block those (Safari, Chrome with third-party cookies off) dropped
  // it: sign up worked, but the next request arrived signed out ("Sign in to enroll in courses.").
  // Rewrites run after this app's own files, so app/api/lab5 is still served by Next.js.
  async rewrites() {
    return [{ source: "/api/:path*", destination: `${API_SERVER}/api/:path*` }];
  },
};

export default nextConfig;

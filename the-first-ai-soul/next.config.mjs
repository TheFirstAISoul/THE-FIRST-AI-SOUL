/** @type {import('next').NextConfig} */
const nextConfig = {
  // Static export: deploy the /out folder to Vercel, Netlify, GitHub Pages, Cloudflare Pages, or any static host.
  output: "export",
  // Set automatically by the GitHub Actions workflow (e.g. "/my-repo"); empty for local dev / user sites.
  basePath: process.env.NEXT_PUBLIC_BASE_PATH || "",
  images: { unoptimized: true },
  reactStrictMode: true,
};

export default nextConfig;

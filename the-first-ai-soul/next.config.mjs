/** @type {import('next').NextConfig} */
const nextConfig = {
  // Server runtime is required for secure AI API routes.
  // Set automatically by the GitHub Actions workflow (e.g. "/my-repo"); empty for local dev / user sites.
  basePath: process.env.NEXT_PUBLIC_BASE_PATH || "",
  images: { unoptimized: true },
  reactStrictMode: true,
};

export default nextConfig;

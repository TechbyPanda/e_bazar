/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    // Seed product images (M8). Redirects to picsum's CDN don't need their own pattern.
    remotePatterns: [new URL("https://picsum.photos/**")],
  },
};

export default nextConfig;

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  trailingSlash: true,
  output: 'export',
  devIndicators: false,
  images: { unoptimized: true },
};

export default nextConfig;

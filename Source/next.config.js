/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Required for the Docker image (standalone output).
  output: "standalone",
};

module.exports = nextConfig;

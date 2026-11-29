/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    // Allow images from Cloudinary (replaces the deprecated `domains` option)
    remotePatterns: [{ protocol: "https", hostname: "res.cloudinary.com" }],
  },
};

export default nextConfig;

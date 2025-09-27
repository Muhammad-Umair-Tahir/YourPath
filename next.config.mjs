/** @type {import('next').NextConfig} */
import createNextIntlPlugin from 'next-intl/plugin';

const nextConfig = {
  async rewrites() {
    return [
      {
        source: "/api/visualize/:path*",
        destination: `${process.env.PRODUCTION_CHATBOT_API_URL || "https://ohhqvsa2ncla6wgoiywgch7mkq.srv.us"}/:path*`,
      },
    ];
  },
  images: {
    remotePatterns: [
      {
        hostname: "res.cloudinary.com",
      },
    ],
  },
  transpilePackages: ["shiki"],
};

const withNextIntl = createNextIntlPlugin();
export default withNextIntl(nextConfig);

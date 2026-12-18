import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  turbopack: {},
  env: {
    FLASK_API_URL: process.env.FLASK_API_URL || 'http://localhost:8080',
  },
  headers: async () => {
    return [
      {
        source: '/(.*)\\.wasm',
        headers: [
          {
            key: 'Content-Type',
            value: 'application/wasm',
          },
        ],
      },
    ]
  },
  webpack(config, { isServer }) {
    if (!isServer) {
      config.resolve.fallback = {
        fs: false
      };
    }

    // Handle WASM files properly
    config.module.rules.push({
      test: /\.wasm$/,
      type: 'asset/resource',
    });

    return config;
  }
};

export default nextConfig;

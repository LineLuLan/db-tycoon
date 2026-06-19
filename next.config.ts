import type { NextConfig } from "next";
import withSerwistInit from "@serwist/next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
};

const withSerwist = withSerwistInit({
  swSrc: "src/app/sw.ts",
  swDest: "public/sw.js",
  disable: process.env.NODE_ENV === "development",
  additionalPrecacheEntries: [
    {
      url: "/~offline",
      revision: "db-tycoon-mvp-1",
    },
    {
      url: "/sql-wasm.wasm",
      revision: "sqljs-1.14.1",
    },
  ],
});

export default withSerwist(nextConfig);

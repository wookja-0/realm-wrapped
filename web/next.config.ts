import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  devIndicators: false,
  // Self-contained server for the Docker image (web/Dockerfile).
  output: "standalone",
  // The home page's few previews take about 2 MB. The default cap is half the free disk.
  images: { maximumDiskCacheSize: 50_000_000 },
  // The OG route reads these font files at runtime; make sure they're traced into the build.
  outputFileTracingIncludes: {
    "/api/og/[season]/[address]": ["./node_modules/pretendard/dist/web/static/woff-subset/Pretendard-{Medium,SemiBold,ExtraBold}.subset.woff"],
    "/api/og/[season]/s/[id]": ["./node_modules/pretendard/dist/web/static/woff-subset/Pretendard-{Medium,SemiBold,ExtraBold}.subset.woff"],
  },
};

export default nextConfig;

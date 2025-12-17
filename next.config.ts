import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  reactCompiler: true,
  // @ts-ignore - vercelToolbar might not be in types yet
  vercelToolbar: false,
  devIndicators: {
    // @ts-ignore - types might be strict
    buildActivity: false,
    // @ts-ignore - types might be strict
    appIsrStatus: false,
  },
};

export default nextConfig;

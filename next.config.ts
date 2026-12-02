import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      // The services page became the prices page.
      { source: "/services", destination: "/prices", permanent: true },
      // ClearMTD became MTDbadger, then moved from Labs to the work pages.
      { source: "/labs/clearmtd", destination: "/work/mtdbadger", permanent: true },
      { source: "/labs/mtdbadger", destination: "/work/mtdbadger", permanent: true },
      // Agent Parrot moved from Labs to the work pages too.
      { source: "/labs/agent-parrot", destination: "/work/agent-parrot", permanent: true },
    ];
  },
};

export default nextConfig;

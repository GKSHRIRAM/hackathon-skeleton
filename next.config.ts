// next.config.ts
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
    // SECURITY FIX [M-7]: Disable x-powered-by header to avoid server fingerprinting
    poweredByHeader: false,
};

export default nextConfig;

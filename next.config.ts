import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  // sharp embarque des binaires libvips natifs platform-specific
  // (@img/sharp-libvips-linuxmusl-* en prod Alpine). On le laisse hors du
  // bundle webpack pour que Next.js le trace correctement vers .next/standalone.
  serverExternalPackages: ["sharp"],
  // Dashboard interne : noindex sur toutes les réponses, y compris les
  // redirections et les routes API (que la balise meta ne couvre pas).
  async headers() {
    return [{ source: "/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] }];
  },
};

export default nextConfig;

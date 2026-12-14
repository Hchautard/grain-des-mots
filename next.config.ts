import type { NextConfig } from "next";

// Sur GitHub Pages, le site est servi sous /<dépôt>/ : la CI passe BASE_PATH=/grain-des-mots.
// En local, rien à régler : le site est servi à la racine.
const basePath = (process.env.BASE_PATH ?? "").replace(/\/+$/, "");

const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  basePath,
  images: { unoptimized: true },
};

export default nextConfig;

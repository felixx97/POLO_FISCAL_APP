import type { NextConfig } from "next";

/**
 * Configuração principal do Next.js (App Router) para o Sede401.
 *
 * Mantém o modo estrito do React ativado para detectar efeitos colaterais
 * indesejados em desenvolvimento e aplica cabeçalhos básicos de segurança.
 */
const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          {
            key: "X-Content-Type-Options",
            value: "nosniff",
          },
          {
            key: "Referrer-Policy",
            value: "strict-origin-when-cross-origin",
          },
        ],
      },
    ];
  },
};

export default nextConfig;

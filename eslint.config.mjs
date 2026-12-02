import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const config = [
  ...nextVitals,
  ...nextTs,
  {
    // Padrões anteriores do projeto (ler localStorage/rota após a hidratação). Mantidos como aviso
    // para não alterar o comportamento já aprovado do cabeçalho, do blog e do banner de cookies.
    rules: { "react-hooks/set-state-in-effect": "warn" },
  },
  { ignores: [".next/**", "out/**", "out-pub/**", "node_modules/**", "studio/**", "reports/**", "next-env.d.ts"] },
];
export default config;

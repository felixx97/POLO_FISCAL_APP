/**
 * Configuração do PostCSS para o Tailwind CSS v4.
 * O plugin oficial @tailwindcss/postcss compila automaticamente as diretivas
 * definidas em src/app/globals.css.
 */
const config = {
  plugins: {
    "@tailwindcss/postcss": {},
  },
};

export default config;

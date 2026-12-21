import nextPlugin from '@next/eslint-plugin-next';
import globals from 'globals';
import jsxA11y from 'eslint-plugin-jsx-a11y';
import reactHooks from 'eslint-plugin-react-hooks';
import base from '@skills/config/eslint';

const HEX = '#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})';
const hexInText = `(?:^|[\\s:(\\[,'"])${HEX}(?![0-9a-zA-Z_-])`;
const colorFn = '\\b(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color)\\(';

const colorMessage = (text) =>
  `Cor (${text}) fora de app/globals.css. Use um token do design system (bg-primary, text-muted-foreground...).`;

const arbitrarySize = '\\[-?[0-9.]+(?:px|rem|em|%|vh|vw|dvh)\\]';

const restrictedSyntax = [
  { text: 'hex', re: hexInText },
  { text: 'função de cor', re: colorFn },
]
  .flatMap(({ text, re }) => [
    { selector: `Literal[value=/${re}/]`, message: colorMessage(text) },
    { selector: `TemplateElement[value.raw=/${re}/]`, message: colorMessage(text) },
  ])
  .concat(
    ['Literal[value=', 'TemplateElement[value.raw='].map((head) => ({
      selector: `${head}/${arbitrarySize}/]`,
      message:
        'Valor arbitrário em classe (rounded-[7px], p-[13px]). Use a escala do Tailwind ou um token do design system.',
    })),
  );

const FORBIDDEN_IMPORT_MESSAGE =
  'A web só fala com a API pelo cliente gerado do contrato (lib/http/client.ts) e nunca lê conteudo/.';

const conteudoPath = '(?:^|[\\\\/.])conteudo(?:[\\\\/]|$)';

const forbiddenImports = {
  paths: [
    { name: 'fs', message: FORBIDDEN_IMPORT_MESSAGE },
    { name: 'node:fs', message: FORBIDDEN_IMPORT_MESSAGE },
    { name: 'fs/promises', message: FORBIDDEN_IMPORT_MESSAGE },
    { name: 'node:fs/promises', message: FORBIDDEN_IMPORT_MESSAGE },
  ],
  patterns: [
    { group: ['@skills/api', '@skills/api/*'], message: FORBIDDEN_IMPORT_MESSAGE },
    {
      group: ['**/apps/api', '**/apps/api/**', '**/api/src/**'],
      message: FORBIDDEN_IMPORT_MESSAGE,
    },
    { group: ['**/conteudo', '**/conteudo/**'], message: FORBIDDEN_IMPORT_MESSAGE },
  ],
};

const conteudoSyntax = [
  { selector: `Literal[value=/${conteudoPath}/]`, message: FORBIDDEN_IMPORT_MESSAGE },
  { selector: `TemplateElement[value.raw=/${conteudoPath}/]`, message: FORBIDDEN_IMPORT_MESSAGE },
];

export default [
  ...base,
  jsxA11y.flatConfigs.recommended,
  reactHooks.configs.flat.recommended,
  {
    plugins: { '@next/next': nextPlugin },
    rules: {
      ...nextPlugin.configs.recommended.rules,
      ...nextPlugin.configs['core-web-vitals'].rules,
    },
  },
  { ignores: ['next-env.d.ts'] },
  { languageOptions: { globals: { ...globals.browser } } },
  {
    files: ['**/*.{ts,tsx}'],
    rules: {
      'no-restricted-syntax': ['error', ...restrictedSyntax, ...conteudoSyntax],
      'no-restricted-imports': ['error', forbiddenImports],
    },
  },
  {
    files: ['lib/imagem-de-compartilhamento.tsx'],
    rules: { 'no-restricted-syntax': ['error', ...conteudoSyntax], 'no-restricted-imports': 'off' },
  },
  {
    files: ['e2e/**/*.ts', 'playwright.config.ts'],
    rules: { 'no-restricted-syntax': ['error', ...restrictedSyntax] },
  },
];

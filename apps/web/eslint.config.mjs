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
    rules: { 'no-restricted-syntax': ['error', ...restrictedSyntax] },
  },
];

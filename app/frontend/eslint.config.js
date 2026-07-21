import js from '@eslint/js';
import globals from 'globals';
import hooks from 'eslint-plugin-react-hooks';
import refresh from 'eslint-plugin-react-refresh';
import react from 'eslint-plugin-react';
export default [
  js.configs.recommended,
  { ignores:['dist'] },
  {
    files:['**/*.{js,jsx}'],
    languageOptions:{ecmaVersion:2024,sourceType:'module',parserOptions:{ecmaFeatures:{jsx:true}},globals:globals.browser},
    plugins:{react,'react-hooks':hooks,'react-refresh':refresh},
    settings:{react:{version:'detect'}},
    rules:{...react.configs.recommended.rules,...hooks.configs.recommended.rules,'react/react-in-jsx-scope':'off','react/prop-types':'off','react-refresh/only-export-components':['warn',{allowConstantExport:true}]}
  }
];

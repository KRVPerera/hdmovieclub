import js from '@eslint/js'
import globals from 'globals'
import react from 'eslint-plugin-react'
import reactHooks from 'eslint-plugin-react-hooks'

// Errors block the Netlify build (real bugs); warnings are cleanup hints.
export default [
    {ignores: ['dist/**', '.netlify/**', 'node_modules/**', '.claude/**']},
    js.configs.recommended,
    {
        files: ['src/**/*.{js,jsx}'],
        languageOptions: {
            ecmaVersion: 'latest',
            sourceType: 'module',
            globals: {...globals.browser},
            parserOptions: {ecmaFeatures: {jsx: true}},
        },
        settings: {react: {version: 'detect'}},
        plugins: {react, 'react-hooks': reactHooks},
        rules: {
            'react/jsx-uses-vars': 'error',
            'react/jsx-uses-react': 'error',
            'react/jsx-key': 'error',
            'react/jsx-no-undef': 'error',
            'react-hooks/rules-of-hooks': 'error',
            'react-hooks/exhaustive-deps': 'warn',
            'no-unused-vars': ['warn', {args: 'none', caughtErrors: 'none'}],
            'no-empty': ['warn', {allowEmptyCatch: true}],
        },
    },
    {
        files: ['src/**/*.test.{js,jsx}', 'src/test/**'],
        languageOptions: {globals: {...globals.browser, ...globals.node}},
    },
    {
        files: ['netlify/**/*.js', '*.config.js'],
        languageOptions: {globals: {...globals.node}},
    },
]

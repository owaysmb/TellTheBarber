const expoConfig = require('eslint-config-expo/flat');

module.exports = [
  {
    ignores: [
      '**/node_modules/**',
      '**/.expo/**',
      '**/dist/**',
      '**/lib/**',
      '**/coverage/**',
      '**/expo-env.d.ts',
    ],
  },
  ...expoConfig,
];

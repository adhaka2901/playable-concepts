module.exports = {
  preset: 'jest-expo/web',
  setupFiles: ['<rootDir>/tests/unit/setup.js'],
  testMatch: ['<rootDir>/tests/unit/**/*.test.{ts,tsx}'],
  moduleNameMapper: {
    // Metro points this at React Native Web's copy when bundling for the web, so the tests do too.
    '^@react-native/assets-registry/registry$': 'react-native-web/dist/cjs/modules/AssetRegistry',
    '^@/assets/(.*)$': '<rootDir>/assets/$1', '^@/(.*)$': '<rootDir>/src/$1' },
};

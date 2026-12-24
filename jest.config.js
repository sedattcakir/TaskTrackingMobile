module.exports = {
  preset: '@react-native/jest-preset',
  // Firestore kural testleri ayrı çalışır: rules-tests/
  testPathIgnorePatterns: ['/node_modules/', '<rootDir>/rules-tests/'],
};

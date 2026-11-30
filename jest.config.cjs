module.exports = {
  testMatch: ['<rootDir>/tests/jest/**/*.test.jsx'],
  extensionsToTreatAsEsm: ['.jsx'],
  testEnvironment: '<rootDir>/tests/jest/entorno.cjs',
  testEnvironmentOptions: {
    url: 'https://viajes.invalid/',
    customExportConditions: ['node', 'node-addons'],
  },
  transform: {
    '^.+\\.jsx?$': [
      'babel-jest',
      {
        babelrc: false,
        configFile: false,
        presets: [['@babel/preset-react', { runtime: 'automatic' }]],
        plugins: ['./tests/jest/base-vite.cjs'],
      },
    ],
  },
  moduleNameMapper: {
    '\\.css$': '<rootDir>/tests/jest/estilos.js',
  },
  setupFilesAfterEnv: ['<rootDir>/tests/jest/configurar.js'],
  collectCoverageFrom: ['src/**/*.{js,jsx}'],
  coverageReporters: ['text', 'json', 'json-summary', 'html'],
  coverageThreshold: {
    global: { statements: 51, functions: 51, lines: 51 },
  },
}

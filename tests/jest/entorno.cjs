const { TestEnvironment } = require('jest-environment-jsdom')

module.exports = class EntornoMSW extends TestEnvironment {
  constructor(configuracion, contexto) {
    super(configuracion, contexto)
    for (const nombre of [
      'fetch',
      'Headers',
      'Request',
      'Response',
      'FormData',
      'TextEncoder',
      'TextDecoder',
      'ReadableStream',
      'BroadcastChannel',
      'AbortController',
      'AbortSignal',
    ]) {
      this.global[nombre] = globalThis[nombre]
    }
  }
}

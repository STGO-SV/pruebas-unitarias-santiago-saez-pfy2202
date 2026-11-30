import { setupWorker } from 'msw/browser'
import { crearHandlers } from './handlers/index.js'

export let worker

export function iniciarMock(base) {
  worker = setupWorker(...crearHandlers(window.location.origin + base))

  return worker.start({
    onUnhandledFrame: 'bypass',
    serviceWorker: {
      url: base + 'mockServiceWorker.js',
      options: { scope: base },
    },
  })
}

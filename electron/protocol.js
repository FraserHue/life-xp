// Serves the built files to the window from app://life-xp/, with no internet
// and no local web server. A fixed address matters: the browser ties your saved
// data to it, so it must stay the same in every version. Never change it.
import { protocol } from 'electron'
import { readFile } from 'node:fs/promises'
import path from 'node:path'

const HOST = 'life-xp'
export const APP_ORIGIN = `app://${HOST}`

const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.woff2': 'font/woff2',
}

// Only files that ship with the app may load or run.
const contentSecurityPolicy = [
  "default-src 'self'",
  "style-src 'self' 'unsafe-inline'",
  "object-src 'none'",
  "base-uri 'none'",
  "form-action 'none'",
  "frame-ancestors 'none'",
].join('; ')

// Must run before the app is ready.
export function registerScheme() {
  protocol.registerSchemesAsPrivileged([
    // "standard" and "secure" make it behave like an https website, which saved
    // data and other browser features rely on.
    { scheme: 'app', privileges: { standard: true, secure: true } },
  ])
}

/** @param {string} folder */
export function serveApp(folder) {
  protocol.handle('app', async (request) => {
    const url = new URL(request.url)
    const file = path.join(folder, decodeURIComponent(url.pathname === '/' ? '/index.html' : url.pathname))
    // Stops addresses like app://life-xp/../../secrets from leaving the folder.
    const isInside = file.startsWith(folder + path.sep)
    if (url.host !== HOST || !isInside) return new Response('Not found', { status: 404 })

    try {
      const type = types[/** @type {keyof typeof types} */ (path.extname(file))] ?? 'application/octet-stream'
      return new Response(new Uint8Array(await readFile(file)), {
        headers: { 'Content-Type': type, 'Content-Security-Policy': contentSecurityPolicy },
      })
    } catch {
      return new Response('Not found', { status: 404 })
    }
  })
}

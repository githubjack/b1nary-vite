/* Netlify Forms: posts a form to the site root, url-encoded.
   Netlify only accepts forms it saw in the deployed HTML, so every form and
   field sent from here needs a matching hidden <form> in index.html. */
const TIMEOUT_MS = 15000

export type SendResult = 'ok' | 'error' | 'offline' | 'timeout'

export async function sendNetlifyForm(form: HTMLFormElement): Promise<SendResult> {
  if (!navigator.onLine) return 'offline'
  try {
    const body = new URLSearchParams()
    new FormData(form).forEach((value, name) => body.append(name, String(value)))
    const response = await fetch('/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: body.toString(),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    })
    return response.ok ? 'ok' : 'error'
  } catch (error) {
    if (error instanceof DOMException && error.name === 'TimeoutError') return 'timeout'
    return navigator.onLine ? 'error' : 'offline'
  }
}

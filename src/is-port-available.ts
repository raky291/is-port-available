import { createServer } from 'node:net'

const UNAVAILABLE_ERROR_CODES = new Set(['EADDRINUSE', 'EACCES'])
const IPV6_UNAVAILABLE_ERROR_CODES = new Set([
  'EADDRNOTAVAIL',
  'EAFNOSUPPORT',
  'EPROTONOSUPPORT',
  'EINVAL',
])
const LOCALHOST_HOSTS = ['127.0.0.1', '::1'] as const

export async function isPortAvailable(port: number): Promise<boolean> {
  for (const host of LOCALHOST_HOSTS) {
    const available = await isPortAvailableOnHost(port, host)

    if (!available) {
      return false
    }
  }

  return true
}

async function isPortAvailableOnHost(
  port: number,
  host: (typeof LOCALHOST_HOSTS)[number],
): Promise<boolean> {
  return await new Promise((resolve, reject) => {
    const server = createServer()

    server.once('error', (error: NodeJS.ErrnoException) => {
      if (error.code !== undefined && UNAVAILABLE_ERROR_CODES.has(error.code)) {
        resolve(false)
        return
      }

      if (
        host === '::1' &&
        error.code !== undefined &&
        IPV6_UNAVAILABLE_ERROR_CODES.has(error.code)
      ) {
        resolve(true)
        return
      }

      reject(error)
    })

    server.listen({ port, host, exclusive: true }, () => {
      server.close((closeError) => {
        if (closeError) {
          reject(closeError)
          return
        }

        resolve(true)
      })
    })
  })
}

import { createServer, type Server } from 'node:net'
import { afterEach, describe, expect, it } from 'vitest'
import { isPortAvailable } from '../src/index'

const servers: Server[] = []
const ipv6Available = await canListen('::1')

afterEach(async () => {
  await Promise.all(servers.splice(0).map(closeServer))
})

describe('isPortAvailable', () => {
  it('returns true when the port is free on localhost', async () => {
    const port = await getFreePort()

    await expect(isPortAvailable(port)).resolves.toBe(true)
  })

  it('returns false when the port is already in use on 127.0.0.1', async () => {
    const port = await occupyPort('127.0.0.1')

    await expect(isPortAvailable(port)).resolves.toBe(false)
  })

  it('returns false when the port is already in use on localhost', async () => {
    const port = await occupyPort('localhost')

    await expect(isPortAvailable(port)).resolves.toBe(false)
  })

  it.skipIf(!ipv6Available)(
    'returns false when the port is already in use on ::1',
    async () => {
      const port = await occupyPort('::1')

      await expect(isPortAvailable(port)).resolves.toBe(false)
    },
  )

  it('returns true again after the occupying server is closed', async () => {
    const server = await listenOnHost(0, 'localhost')
    const port = getServerPort(server)

    await expect(isPortAvailable(port)).resolves.toBe(false)

    await closeServer(server)
    servers.splice(servers.indexOf(server), 1)

    await expect(isPortAvailable(port)).resolves.toBe(true)
  })
})

async function occupyPort(host: string): Promise<number> {
  const server = await listenOnHost(0, host)
  return getServerPort(server)
}

async function getFreePort(): Promise<number> {
  const server = await listenOnHost(0, '127.0.0.1')
  const port = getServerPort(server)
  await closeServer(server)
  servers.splice(servers.indexOf(server), 1)

  if (ipv6Available) {
    const ipv6Server = await listenOnHost(port, '::1')
    await closeServer(ipv6Server)
    servers.splice(servers.indexOf(ipv6Server), 1)
  }

  return port
}

function listenOnHost(port: number, host: string): Promise<Server> {
  return new Promise((resolve, reject) => {
    const server = createServer()

    server.once('error', reject)
    server.listen({ port, host, exclusive: true }, () => {
      servers.push(server)
      resolve(server)
    })
  })
}

function canListen(host: string): Promise<boolean> {
  return new Promise((resolve) => {
    const server = createServer()

    server.once('error', () => {
      resolve(false)
    })

    server.listen({ port: 0, host, exclusive: true }, () => {
      server.close(() => {
        resolve(true)
      })
    })
  })
}

function getServerPort(server: Server): number {
  const address = server.address()

  if (address === null || typeof address === 'string') {
    throw new Error('Expected the server to be listening on a TCP port')
  }

  return address.port
}

function closeServer(server: Server): Promise<void> {
  return new Promise((resolve, reject) => {
    if (!server.listening) {
      resolve()
      return
    }

    server.close((error) => {
      if (error) {
        reject(error)
        return
      }

      resolve()
    })
  })
}

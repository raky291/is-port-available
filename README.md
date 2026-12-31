# is-port-available

Check if a TCP port is available on localhost.

## Install

```bash
pnpm add @raky291/is-port-available
```

## Usage

```ts
import { isPortAvailable } from '@raky291/is-port-available'

if (await isPortAvailable(3000)) {
  // start server
}
```

## API

### `isPortAvailable(port)`

Returns a `Promise<boolean>`.

- `true` when the port can be bound on localhost (`127.0.0.1` and `::1`)
- `false` when either bind fails with `EADDRINUSE` or `EACCES`

If IPv6 localhost is not available on the machine, only `127.0.0.1` is checked.

The port is passed directly to Node.js. Invalid values reject the promise with the error from `listen`.

## Requirements

- Node.js 22 or later
- ESM only

## License

[MIT](./LICENSE)

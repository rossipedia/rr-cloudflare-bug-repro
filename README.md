## Vite+React Router plugin eager dependency optimization bug

To repro:

```sh
npm install
npm run preview
```

Then visit http://localhost:4173

## TL;DR:

Vite plugins that configure eager dependency optimization can cause the `detectRouteChunksIfEnabled` child compilation to return a different result than the client build, leading to an inconsistent client and server manifest when `splitRouteModules` is `true`.

## Details

This is most easily reproducible with `@cloudflare/vite-plugin`, which configures the `worker` environment with:

```ts
optimizeDeps: {
  noDiscovery: false
}
```

When the client bundle determines if a route is splittable, imports are not considered as shared code. So the JSX import does not block splitting. This results in separate client modules for `HydrationFallback` and the `default` route content in the client manifest.

However, when the server manifest is generated, eager dependency optimization means that transforms run, and since `react/jsx-runtime` is CommonJS, this leads to CJS interop code being injected into the route module. This interop code _is_ treated as shared code between components, which leads to the server manifest generation step deciding that the route module is _not_ splittable.

You can see this by looking at the build output of this repo.

Neither the client manifest nor the server manifest will contain an entry for `hydrateFallbackModule`, yet there will be a chunk for `HydrateFallback` in the build output for the client bundle.

However, the _server_ build itself will render the `HydrateFallback`, leading to a mismatch between server and client expectations, which results in the server-rendered `HydrateFallback` content being ignored when the route finally hydrates, with the user seing the output of _both_ components.


## Credit for discovery (and Claude / AI disclosure)

This issue was originally [raised on the Discord server]() by user `louren.co`, and diagnosed with the help of Claude Code.

`louren.co` shared two messages from the diagnostic, one explaining the [analysis](./analysis.md), and the other offering [suggestions](./suggestions.md) for a fix. Those suggestions directly informed/guided the fixes in this PR.

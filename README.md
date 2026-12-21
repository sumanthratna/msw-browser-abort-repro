# MSW browser abort reproduction

Run with Node.js 22.12+ or 24 and a Chromium browser:

```sh
npm ci
npm run dev
```

Open http://127.0.0.1:5173. The page waits for the MSW handler to enter
before aborting the fetch. No timer is used to guess when to abort; the one
second bound only stops the handler from waiting forever.

Observed in MSW 3.0.13:

```text
page fetch: AbortError
handler observed abort within 1000 ms: false
```

The expected second line for a signal that follows the browser request is
`handler observed abort within 1000 ms: true`.

# Shared Dictionaries POC

Small local proof of concept for Compression Dictionary Transport using one
existing JavaScript asset as a dictionary for a newer version.

## What it demonstrates

- `Use-As-Dictionary` on `app.v1.js`
- `Available-Dictionary` and `Dictionary-ID` negotiation on `app.v2.js`
- dictionary-compressed Brotli payloads using `Content-Encoding: dcb`
- fallback behavior when the browser does not advertise a matching dictionary

## Prerequisites

- Node.js
- `brotli`
- `openssl`
- A recent Chrome or Chromium build with Shared Dictionaries support

## Run

```sh
npm run build
npm start
```

Open `http://localhost:3000`.

## Test flow

1. Open DevTools Network.
2. Load `app.v1.js` from the page.
3. Load `app.v2.js` from the page.
4. Inspect the second request and response.

If your browser supports the feature and the dictionary is accepted, you should
see:

- request `Accept-Encoding` containing `dcb`
- request `Available-Dictionary` matching the generated hash
- response `Content-Encoding: dcb`

If not, the demo still works by serving the plain `app.v2.js` fallback.

## Notes

- The generated `dcb` artifact lives in `generated/app.v2.js.dcb`.
- The dictionary hash metadata lives in
  `generated/dictionary-manifest.json`.
- The server logs every request path and the relevant negotiation headers.

## Build details

The build script follows the MDN recipe for Brotli dictionary-compressed
responses:

1. prepend the `dcb` magic bytes
2. append the raw SHA-256 of the dictionary file
3. append Brotli output produced with `brotli -D`

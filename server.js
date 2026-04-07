const fs = require("node:fs");
const path = require("node:path");
const http = require("node:http");

const port = Number(process.env.PORT || 3000);
const rootDir = __dirname;
const publicDir = path.join(rootDir, "public");
const generatedDir = path.join(rootDir, "generated");
const manifestPath = path.join(generatedDir, "dictionary-manifest.json");

function readFileBuffer(filePath) {
  return fs.readFileSync(filePath);
}

function loadManifest() {
  if (!fs.existsSync(manifestPath)) {
    throw new Error(
      "Missing generated/dictionary-manifest.json. Run `npm run build` first."
    );
  }

  return JSON.parse(fs.readFileSync(manifestPath, "utf8"));
}

function contentTypeFor(filePath) {
  if (filePath.endsWith(".html")) {
    return "text/html; charset=utf-8";
  }

  if (filePath.endsWith(".js")) {
    return "application/javascript; charset=utf-8";
  }

  if (filePath.endsWith(".json")) {
    return "application/json; charset=utf-8";
  }

  return "application/octet-stream";
}

function send(res, statusCode, headers, body) {
  res.writeHead(statusCode, headers);
  res.end(body);
}

function loadAssets() {
  const manifest = loadManifest();

  return {
    manifest,
    indexHtml: readFileBuffer(path.join(publicDir, "index.html")),
    appV1: readFileBuffer(path.join(publicDir, "app.v1.js")),
    appV2: readFileBuffer(path.join(publicDir, "app.v2.js")),
    appV2Dcb: readFileBuffer(path.join(generatedDir, "app.v2.js.dcb"))
  };
}

function logRequest(req, mode) {
  const acceptEncoding = req.headers["accept-encoding"] || "";
  const availableDictionary = req.headers["available-dictionary"] || "";
  const dictionaryId = req.headers["dictionary-id"] || "";
  const line = [
    req.method,
    req.url,
    `mode=${mode}`,
    `accept-encoding=${JSON.stringify(acceptEncoding)}`,
    `available-dictionary=${JSON.stringify(availableDictionary)}`,
    `dictionary-id=${JSON.stringify(dictionaryId)}`
  ].join(" ");

  console.log(line);
}

function supportsDcb(req) {
  const acceptEncoding = String(req.headers["accept-encoding"] || "");
  return acceptEncoding.split(",").some((value) => value.trim() === "dcb");
}

function isMatchingDictionary(req, manifest) {
  return req.headers["available-dictionary"] === manifest.dictionaryHashHeader;
}

function createServer() {
  const assets = loadAssets();

  return http.createServer((req, res) => {
    if (!req.url) {
      send(res, 400, { "Content-Type": "text/plain; charset=utf-8" }, "Bad Request");
      return;
    }

    const url = new URL(req.url, `http://${req.headers.host || "localhost"}`);

    if (url.pathname === "/") {
      logRequest(req, "index");
      send(
        res,
        200,
        {
          "Content-Type": contentTypeFor("index.html"),
          "Cache-Control": "no-store"
        },
        assets.indexHtml
      );
      return;
    }

    if (url.pathname === "/dictionary-info") {
      logRequest(req, "dictionary-info");
      send(
        res,
        200,
        {
          "Content-Type": contentTypeFor("data.json"),
          "Cache-Control": "no-store"
        },
        JSON.stringify(assets.manifest, null, 2)
      );
      return;
    }

    if (url.pathname === "/app.v1.js") {
      logRequest(req, "dictionary-source");
      send(
        res,
        200,
        {
          "Content-Type": contentTypeFor("app.v1.js"),
          "Cache-Control": "public, max-age=3600",
          "Use-As-Dictionary": 'match="/app.v2.js", id="app-v1-demo"',
          "Vary": "Accept-Encoding"
        },
        assets.appV1
      );
      return;
    }

    if (url.pathname === "/app.v2.js") {
      const canUseDictionary = supportsDcb(req) && isMatchingDictionary(req, assets.manifest);

      if (canUseDictionary) {
        logRequest(req, "dictionary-compressed");
        send(
          res,
          200,
          {
            "Content-Type": contentTypeFor("app.v2.js"),
            "Content-Encoding": "dcb",
            "Cache-Control": "no-store",
            "Vary": "Accept-Encoding, Available-Dictionary, Dictionary-ID"
          },
          assets.appV2Dcb
        );
        return;
      }

      logRequest(req, "plain-fallback");
      send(
        res,
        200,
        {
          "Content-Type": contentTypeFor("app.v2.js"),
          "Cache-Control": "no-store",
          "Vary": "Accept-Encoding, Available-Dictionary, Dictionary-ID"
        },
        assets.appV2
      );
      return;
    }

    const staticPath = path.join(publicDir, url.pathname.replace(/^\/+/, ""));

    if (staticPath.startsWith(publicDir) && fs.existsSync(staticPath) && fs.statSync(staticPath).isFile()) {
      logRequest(req, "static");
      send(
        res,
        200,
        {
          "Content-Type": contentTypeFor(staticPath),
          "Cache-Control": "no-store"
        },
        readFileBuffer(staticPath)
      );
      return;
    }

    logRequest(req, "not-found");
    send(
      res,
      404,
      { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" },
      "Not found"
    );
  });
}

const server = createServer();

server.listen(port, () => {
  console.log(`Shared Dictionaries POC listening on http://localhost:${port}`);
});

import http from "node:http";
import express from "express";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { bootstrap } from "@mercuryworkshop/proxy-bootstrap";
import { server as wisp } from "@mercuryworkshop/wisp-js/server";

const ROOT_DIR = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC_DIR = path.join(ROOT_DIR, "public");
const INDEX_FILE = path.join(PUBLIC_DIR, "index.html");

// Fail at startup with a useful Render log instead of serving a misleading 404
// if the service was deployed with the wrong root directory or incomplete files.
await fs.access(INDEX_FILE);

// Scramjet is deliberately limited to HTTPS and a known list of public viewer
// sites plus Instagram/CDN hosts. Do not enable private or loopback IP access.
const allowedDomains = [
  "anonyig.com", "insta-stories-viewer.com", "storiesig.info", "snapgram.io",
  "igexport.com", "iqsaved.com", "pathsocial.com", "anonyviewer.com",
  "storiesig.com", "fastdl.app", "imginn.com", "dolphinradar.com",
  "anonystory.com", "anonystoryviewer.com", "anonyig.io", "insnoop.com",
  "inviziogram.com", "anonstories.org", "instagram.com", "cdninstagram.com",
  "fbcdn.net", "cloudflare.com", "googleapis.com", "gstatic.com",
  "googleusercontent.com", "cloudfront.net", "akamaized.net", "amazonaws.com"
];
wisp.options.allow_private_ips = false;
wisp.options.allow_loopback_ips = false;
wisp.options.allow_direct_ip = false;
wisp.options.allow_udp_streams = false;
wisp.options.allow_tcp_streams = true;
wisp.options.port_whitelist = [443];
wisp.options.hostname_whitelist = allowedDomains.map(
  (domain) => new RegExp(`(^|\\.)${domain.replaceAll(".", "\\.")}$`, "i")
);
wisp.options.stream_limit_total = 48;
wisp.options.stream_limit_per_host = 12;

const { routeRequest, routeUpgrade } = await bootstrap({ transport: "libcurl" });
const app = express();
app.disable("x-powered-by");

app.get("/health", (_req, res) => res.status(200).json({
  ok: true,
  service: "roti-manis-scramjet",
  transport: "libcurl-wisp",
  browser: true
}));

// Scramjet's own runtime files must be served before the app's static files.
app.use((req, res, next) => {
  if (routeRequest(req, res)) return;
  next();
});

// Use paths anchored to this file, not process.cwd(). Render can change the
// working directory based on rootDir; relative static paths caused the UI to
// fall through to the generic Not Found handler on some deployments.
app.get("/", (_req, res, next) => {
  res.sendFile(INDEX_FILE, (error) => {
    if (error) next(error);
  });
});
app.use(express.static(PUBLIC_DIR, {
  etag: true,
  maxAge: "1h",
  index: "index.html",
  setHeaders(res, filePath) {
    if (filePath.endsWith(".js")) res.setHeader("Content-Type", "application/javascript; charset=utf-8");
  }
}));
app.use((req, res) => res.status(404).type("text/plain").send(
  `Not Found: ${req.method} ${req.path}. Browser UI is at / and health check is at /health.`
));
app.use((error, _req, res, _next) => {
  console.error("HTTP request failed", error);
  if (res.headersSent) return;
  res.status(500).type("text/plain").send("Scramjet service error. Check the Render service logs.");
});

const server = http.createServer(app);
server.on("upgrade", (req, socket, head) => {
  let pathname = "/";
  try { pathname = new URL(req.url || "/", `http://${req.headers.host || "localhost"}`).pathname; } catch {}
  // Only the Wisp endpoint is accepted; other WebSocket upgrades are closed.
  if (pathname === "/wisp/") {
    routeUpgrade(req, socket, head);
    return;
  }
  socket.destroy();
});

const port = Number(process.env.PORT || 3030);
server.listen(port, "0.0.0.0", () => {
  console.log(`Roti Manis Scramjet listening on ${port}; public UI: ${INDEX_FILE}`);
});

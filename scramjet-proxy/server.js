import http from "node:http";
import express from "express";
import { bootstrap } from "@mercuryworkshop/proxy-bootstrap";
import { server as wisp } from "@mercuryworkshop/wisp-js/server";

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
app.get("/health", (_req, res) => res.status(200).json({ ok: true, service: "roti-manis-scramjet", transport: "libcurl-wisp" }));
app.use((req, res, next) => {
  if (routeRequest(req, res)) return;
  next();
});
app.use(express.static("public", {
  etag: true,
  maxAge: "1h",
  setHeaders(res, filePath) {
    if (filePath.endsWith(".js")) res.setHeader("Content-Type", "application/javascript; charset=utf-8");
  }
}));
app.use((_req, res) => res.status(404).send("Not found"));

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
  console.log(`Roti Manis Scramjet listening on ${port}`);
});

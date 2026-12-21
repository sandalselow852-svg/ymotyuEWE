/* Roti Manis static Scramjet bootstrap: public Wisp only, no private server. */
(function () {
  const WISP_ENDPOINTS = [
    "wss://anura.pro",
    "wss://webmc.xyz/api/wisp",
    "wss://holyunblocker.org/wisp/",
    "wss://fern.best/wisp/",
    "wss://eu-central.wisp.q13x.com/",
    "wss://se-asia.wisp.q13x.com/",
    "wss://us-east.wisp.q13x.com",
    "wss://wisp.webmc.xyz/"
  ];

  function loadScript(src) {
    return new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = src;
      script.async = false;
      script.onload = resolve;
      script.onerror = () => reject(new Error("Gagal memuat aset Scramjet: " + src));
      document.head.appendChild(script);
    });
  }

  async function registerServiceWorker() {
    if (!("serviceWorker" in navigator)) throw new Error("Browser ini tidak mendukung Service Worker.");
    const registration = await navigator.serviceWorker.register("/sw.js", {
      scope: "/",
      type: "classic",
      updateViaCache: "none"
    });
    await navigator.serviceWorker.ready;
    let worker = registration.active || navigator.serviceWorker.controller;
    if (!worker) {
      worker = await new Promise((resolve, reject) => {
        const timer = setTimeout(() => reject(new Error("Service Worker Scramjet tidak aktif.")), 12000);
        navigator.serviceWorker.addEventListener("controllerchange", () => {
          clearTimeout(timer);
          resolve(navigator.serviceWorker.controller || registration.active);
        }, { once: true });
      });
    }
    if (!worker) throw new Error("Service Worker Scramjet tidak ditemukan.");
    return worker;
  }

  async function createWorkingTransport() {
    const failures = [];
    for (const endpoint of WISP_ENDPOINTS) {
      let client;
      try {
        client = new window.LibcurlTransport.LibcurlClient({ websocket: endpoint });
        await client.init();
        const response = await client.request(
          new URL("https://example.com/"),
          "GET",
          null,
          [["accept", "text/html"]],
          AbortSignal.timeout(6000)
        );
        if (response.status < 200 || response.status >= 400) {
          throw new Error("uji HTTP melalui Wisp mengembalikan " + response.status);
        }
        const probeText = await new Response(response.body).text();
        if (!probeText || !probeText.toLowerCase().includes("example domain")) {
          throw new Error("uji HTTPS tidak mengembalikan halaman contoh yang valid");
        }
        window.ROTI_ACTIVE_WISP = endpoint;
        return client;
      } catch (error) {
        failures.push(new URL(endpoint).host + ": " + (error?.message || "gagal terhubung"));
      }
    }
    throw new Error("Tidak ada Wisp publik yang bisa dipakai. " + failures.join(" | "));
  }

  window.initBootstrap = async function initBootstrap() {
    await loadScript("/scramjet/scramjet.js");
    await loadScript("/controller/controller.api.js");
    await loadScript("/utils/scramjet-utils.js");
    await loadScript("/libcurl/index.js");

    const serviceworker = await registerServiceWorker();
    const transport = await createWorkingTransport();
    const api = window.$scramjetController;
    if (!api?.Controller || !api?.config) throw new Error("Scramjet Controller gagal dimuat.");
    api.config.injectPath = "/controller/controller.inject.js";
    api.config.wasmPath = "/scramjet/scramjet.wasm";
    api.config.scramjetPath = "/scramjet/scramjet.js";

    window.setInterval(() => {
      navigator.serviceWorker.controller?.postMessage("keepalive");
    }, 15000);

    return new api.Controller({ serviceworker, transport });
  };
})();

/* Roti Manis static Scramjet bootstrap: Netlify assets + public Wisp relays. */
(function () {
  // Anura's public static Scramjet project documents this exact Wisp URL.
  // The other entries are community-listed candidates; every endpoint is probed
  // before being selected and failures are reported to the embedding Roti page.
  const WISP_ENDPOINTS = [
    "wss://anura.pro/wisp/",
    "wss://wisp.xutilities.dev/",
    "wss://webmc.xyz/api/wisp/",
    "wss://holyunblocker.org/wisp/",
    "wss://fern.best/wisp/",
    "wss://eu-central.wisp.q13x.com/",
    "wss://se-asia.wisp.q13x.com/",
    "wss://us-east.wisp.q13x.com/",
    "wss://wisp.webmc.xyz/"
  ];

  function report(stage, extra = {}) {
    window.ROTI_SCRAMJET_STAGE = stage;
    window.dispatchEvent(new CustomEvent("roti-scramjet-stage", { detail: { stage, ...extra } }));
  }

  function loadScript(src) {
    return new Promise((resolve, reject) => {
      const existing = document.querySelector(`script[data-scramjet-src="${src}"]`);
      if (existing?.dataset.loaded === "true") return resolve();
      const script = existing || document.createElement("script");
      script.src = src;
      script.async = false;
      script.dataset.scramjetSrc = src;
      script.onload = () => { script.dataset.loaded = "true"; resolve(); };
      script.onerror = () => reject(new Error("Aset Scramjet gagal dimuat: " + src + ". Periksa hasil build Netlify."));
      if (!existing) document.head.appendChild(script);
    });
  }

  async function registerServiceWorker() {
    report("Mendaftarkan Service Worker Scramjet…");
    if (!("serviceWorker" in navigator)) throw new Error("Browser ini tidak mendukung Service Worker. Gunakan HTTPS dan browser terbaru.");
    const registration = await navigator.serviceWorker.register("/sw.js", {
      scope: "/",
      type: "classic",
      updateViaCache: "none"
    });
    await navigator.serviceWorker.ready;
    let worker = registration.active || navigator.serviceWorker.controller;
    if (!worker) {
      worker = await new Promise((resolve, reject) => {
        const timer = setTimeout(() => reject(new Error("Service Worker terdaftar tetapi tidak aktif setelah 15 detik.")), 15000);
        navigator.serviceWorker.addEventListener("controllerchange", () => {
          clearTimeout(timer);
          resolve(navigator.serviceWorker.controller || registration.active);
        }, { once: true });
      });
    }
    if (!worker || worker.state === "redundant") throw new Error("Service Worker Scramjet tidak aktif. Muat ulang situs setelah deploy Netlify selesai.");
    return worker;
  }

  async function createWorkingTransport() {
    const failures = [];
    if (!window.LibcurlTransport?.LibcurlClient) {
      throw new Error("Library Libcurl tidak tersedia (/libcurl/index.js). Build Scramjet Netlify belum lengkap.");
    }

    // Probe a small number of public relays concurrently. This avoids a long
    // serial wait when several community endpoints are offline, while keeping
    // connection fan-out limited to three public relays at a time.
    const queue = [...WISP_ENDPOINTS];
    const activeClients = new Set();
    let winner = null;
    let winnerEndpoint = "";

    async function probe(endpoint) {
      let client;
      try {
        if (winner) return;
        report("Menguji relay Wisp publik…", { endpoint });
        client = new window.LibcurlTransport.LibcurlClient({ websocket: endpoint });
        activeClients.add(client);
        await Promise.race([
          client.init(),
          new Promise((_, reject) => setTimeout(() => reject(new Error("inisialisasi transport melebihi 8 detik")), 8000))
        ]);
        if (client.ready === false) throw new Error("runtime Libcurl belum siap");

        const response = await client.request(
          new URL("https://example.com/"),
          "GET",
          null,
          [["accept", "text/html"]],
          AbortSignal.timeout(6000)
        );
        if (response.status < 200 || response.status >= 400) {
          throw new Error("uji HTTPS mengembalikan HTTP " + response.status);
        }
        const probeText = await new Response(response.body).text();
        if (!probeText || probeText.length < 40) throw new Error("uji HTTPS tidak mengembalikan isi halaman");

        if (!winner) {
          winner = client;
          winnerEndpoint = endpoint;
          window.ROTI_ACTIVE_WISP = endpoint;
          report("Relay Wisp terhubung.", { endpoint });
          // Close other concurrent probes; keep only the selected relay open.
          for (const other of activeClients) {
            if (other !== winner) {
              try { other.close?.(); } catch {}
            }
          }
        } else {
          try { client.close?.(); } catch {}
        }
      } catch (error) {
        try { client?.close?.(); } catch {}
        failures.push(endpoint + " — " + (error?.message || "gagal terhubung"));
      } finally {
        if (client) activeClients.delete(client);
      }
    }

    async function worker() {
      while (!winner && queue.length) {
        const endpoint = queue.shift();
        await probe(endpoint);
      }
    }

    await Promise.all([worker(), worker(), worker()]);
    if (winner) {
      // It may have been removed from the active set by its successful probe;
      // the winning client remains available for the Scramjet controller.
      return winner;
    }
    throw new Error("Semua relay Wisp publik gagal diuji. Coba lagi nanti atau ganti relay. Detail: " + failures.join(" | "));
  }

  window.initBootstrap = async function initBootstrap() {
    report("Memuat file inti Scramjet…");
    await loadScript("/scramjet/scramjet.js");
    await loadScript("/controller/controller.api.js");
    await loadScript("/utils/scramjet-utils.js");
    await loadScript("/libcurl/index.js");

    if (!window.$scramjetController?.Controller || !window.$scramjetUtils?.ManagedPlugin) {
      throw new Error("File Controller/Utils Scramjet termuat tetapi API tidak ditemukan. Versi aset tidak cocok.");
    }

    const serviceworker = await registerServiceWorker();
    const transport = await createWorkingTransport();
    const api = window.$scramjetController;
    api.config.injectPath = "/controller/controller.inject.js";
    api.config.wasmPath = "/scramjet/scramjet.wasm";
    api.config.scramjetPath = "/scramjet/scramjet.js";

    report("Menyalakan Controller Scramjet…");
    const controller = new api.Controller({ serviceworker, transport });
    await controller.wait();
    report("Controller Scramjet siap.");
    window.setInterval(() => {
      navigator.serviceWorker.controller?.postMessage("keepalive");
    }, 15000);
    return controller;
  };
})();

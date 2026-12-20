(function (root) {
  "use strict";

  const IG_HOSTS = new Set(["instagram.com", "www.instagram.com", "m.instagram.com", "instagr.am", "www.instagr.am"]);
  const RESERVED = new Set(["p", "reel", "reels", "tv", "explore", "accounts", "direct"]);

  function normalizeUsername(value) {
    const raw = String(value == null ? "" : value).trim();
    if (!raw) throw new Error("Masukkan username Instagram terlebih dahulu.");

    let username = raw;
    const urlLike = /^(?:https?:\/\/)?(?:www\.)?(?:m\.)?(?:instagram\.com|instagr\.am)\//i.test(raw);
    if (urlLike) {
      let parsed;
      try {
        parsed = new URL(/^https?:\/\//i.test(raw) ? raw : "https://" + raw);
      } catch (_) {
        throw new Error("Link Instagram tidak valid.");
      }
      if (!IG_HOSTS.has(parsed.hostname.toLowerCase())) {
        throw new Error("Gunakan username atau link profil Instagram.");
      }
      const parts = parsed.pathname.split("/").filter(Boolean).map((part) => {
        try { return decodeURIComponent(part); } catch (_) { return part; }
      });
      if (!parts.length) throw new Error("Link tersebut tidak memuat username Instagram.");
      const first = parts[0].toLowerCase();
      if (first === "stories") username = parts[1] || "";
      else if (RESERVED.has(first)) throw new Error("Tempel link profil atau username, bukan link postingan/Reel.");
      else username = parts[0];
    }

    username = String(username).trim().replace(/^@/, "");
    if (!/^[A-Za-z0-9._]{1,30}$/.test(username)) {
      throw new Error("Username Instagram tidak valid. Gunakan 1–30 huruf, angka, titik, atau garis bawah.");
    }
    return username;
  }

  // Use Snapgram's dedicated public viewer pages inside Roti.
  // These pages render their own results; Roti does not scrape cross-origin iframe content.
  const VIEWERS = Object.freeze({
    profile: "https://www.snapgram.io/id/instagram-profile-viewer/",
    story: "https://www.snapgram.io/id/anonymous-instagram-story-viewer/",
    highlights: "https://www.snapgram.io/id/instagram-highlights-viewer/"
  });

  function normalizeViewerTarget(value, mode = "story") {
    const raw = String(value == null ? "" : value).trim();
    if (!raw) throw new Error("Masukkan username Instagram terlebih dahulu.");

    // Snapgram's Highlights page accepts direct Instagram Highlight links too.
    // Preserve those links rather than misreading the path segment as a username.
    if (mode === "highlights") {
      let candidate = raw;
      if (/^(?:www\.)?instagram\.com\//i.test(candidate)) candidate = "https://" + candidate;
      try {
        const parsed = new URL(candidate);
        if (IG_HOSTS.has(parsed.hostname.toLowerCase())) {
          const path = parsed.pathname.toLowerCase();
          if (/^\/stories\/highlights\/[^/]+/.test(path) || /^\/s\/[^/]+/.test(path)) {
            return parsed.toString();
          }
        }
      } catch (_) { /* Fall through to username/profile URL validation. */ }
    }
    return normalizeUsername(raw);
  }

  function viewerUrl(value, mode = "story") {
    const route = VIEWERS[mode];
    if (!route) throw new Error("Jenis penampil Instagram tidak dikenal.");
    const target = normalizeViewerTarget(value, mode);
    return route + "?username=" + encodeURIComponent(target);
  }

  async function fetchStories(value, services) {
    const deps = services || {};
    if (typeof deps.api !== "function") throw new Error("Penghubung backend Roti Manis belum siap.");
    const username = normalizeUsername(value);
    let result = await deps.api({ a: "story", p: "instagram", q: username });
    if (result && result.run) {
      if (typeof deps.finishJob !== "function") throw new Error("Proses Story belum dapat dilanjutkan.");
      result = await deps.finishJob(result, "storyp", "Mengambil Story Instagram");
    }
    return result;
  }

  root.RotiInstagramEngine = Object.freeze({ normalizeUsername, normalizeViewerTarget, viewerUrl, fetchStories, viewers: VIEWERS });
})(globalThis);

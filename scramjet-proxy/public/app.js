const VIEWERS = [
  { name: "AnonyIG Story", url: "https://anonyig.com/id1/" },
  { name: "AnonyIG Profile", url: "https://anonyig.com/id1/instagram-viewer/" },
  { name: "Insta Stories Viewer", url: "https://insta-stories-viewer.com/id/" },
  { name: "StoriesIG.info", url: "https://storiesig.info/id8XD/" },
  { name: "Snapgram Story", url: "https://www.snapgram.io/id/anonymous-instagram-story-viewer/" },
  { name: "Snapgram Downloader", url: "https://www.snapgram.io/id/instagram-story-downloader/" },
  { name: "IGExport", url: "https://igexport.com/id/ig-story-download/" },
  { name: "IQSaved", url: "https://iqsaved.com/id/instagram-story-viewer/" },
  { name: "Path Social", url: "https://www.pathsocial.com/id/free-instagram-tools/instagram-story-viewer/" },
  { name: "AnonyViewer", url: "https://anonyviewer.com/id" },
  { name: "StoriesIG.com", url: "https://storiesig.com/id1" },
  { name: "FastDL", url: "https://fastdl.app/id3gF/instagram-anonymously-viewer" },
  { name: "Imginn", url: "https://imginn.com/" },
  { name: "Dolphin Radar", url: "https://www.dolphinradar.com/anonymous-instagram-story-viewer" },
  { name: "Anonystoryviewer", url: "https://anonystoryviewer.com/id/" },
  { name: "Anonystory", url: "https://anonystory.com/" },
  { name: "AnonyIG.io", url: "https://anonyig.io/" },
  { name: "Insnoop", url: "https://insnoop.com/" },
  { name: "Inviziogram", url: "https://inviziogram.com/" },
  { name: "AnonStories", url: "https://anonstories.org/" }
];
const ALLOWED_HOSTS = [
  "anonyig.com","insta-stories-viewer.com","storiesig.info","snapgram.io","igexport.com",
  "iqsaved.com","pathsocial.com","anonyviewer.com","storiesig.com","fastdl.app","imginn.com",
  "dolphinradar.com","anonystory.com","anonystoryviewer.com","anonyig.io","insnoop.com",
  "inviziogram.com","anonstories.org","instagram.com"
];
const $ = (selector) => document.querySelector(selector);
const address = $("#address");
const statusEl = $("#status");
const frameEl = $("#sj-frame");
let controller;
let frame;

function allowedUrl(value) {
  let url;
  try { url = new URL(value); } catch { throw new Error("URL tidak valid."); }
  if (url.protocol !== "https:") throw new Error("Hanya URL HTTPS yang diizinkan.");
  const host = url.hostname.toLowerCase();
  if (!ALLOWED_HOSTS.some((domain) => host === domain || host.endsWith("." + domain))) {
    throw new Error("Domain ini tidak masuk daftar situs viewer yang diizinkan.");
  }
  return url.toString();
}

async function init() {
  try {
    controller = await initBootstrap();
    await controller.wait();
    const cachePlugin = new $scramjetUtils.HttpCachePlugin();
    const urlWatcher = new $scramjetUtils.UrlWatcherPlugin((url) => {
      try { address.value = url; } catch {}
    });
    const catchEscapedLinks = new $scramjetUtils.CatchEscapedLinksPlugin((url) =>
      new URL(`/?goto=${encodeURIComponent(url.href)}`, location.origin)
    );
    frame = controller.createFrame(frameEl, {
      plugins: [cachePlugin, urlWatcher, catchEscapedLinks]
    });
    statusEl.textContent = "Scramjet siap. Pilih salah satu situs viewer.";
    const params = new URLSearchParams(location.search);
    const user = (params.get("username") || "").replace(/^@/, "").trim();
    $("#username").value = user;
    const initial = params.get("goto");
    if (initial) await navigate(initial);
    history.replaceState(null, "", location.pathname);
  } catch (error) {
    console.error("Scramjet initialization failed", error);
    statusEl.textContent = "Scramjet gagal dimulai: " + (error.message || error);
  }
}

async function navigate(value) {
  if (!frame) throw new Error("Scramjet belum siap. Muat ulang halaman.");
  let target = String(value || "").trim();
  if (!/^https?:\/\//i.test(target)) target = "https://" + target;
  target = allowedUrl(target);
  address.value = target;
  statusEl.textContent = "Memuat " + new URL(target).hostname + "…";
  await frame.go(target);
  statusEl.textContent = "Halaman dimuat. Masukkan username di form situs viewer.";
}

$("#address-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  try { await navigate(address.value); }
  catch (error) { statusEl.textContent = error.message || "Tidak dapat membuka situs."; }
});
$("#back").addEventListener("click", () => frame?.back());
$("#forward").addEventListener("click", () => frame?.forward());
$("#reload").addEventListener("click", () => frame?.reload());
$("#copy-user").addEventListener("click", async () => {
  const user = $("#username").value.trim().replace(/^@/, "");
  if (!user) { statusEl.textContent = "Isi username terlebih dahulu."; return; }
  try { await navigator.clipboard.writeText(user); statusEl.textContent = "Username disalin."; }
  catch { statusEl.textContent = "Clipboard tidak diizinkan. Salin username secara manual."; }
});

const sites = $("#sites");
for (const site of VIEWERS) {
  const card = document.createElement("div");
  card.className = "site";
  const title = document.createElement("b");
  title.textContent = site.name;
  const desc = document.createElement("small");
  desc.textContent = new URL(site.url).hostname;
  const button = document.createElement("button");
  button.type = "button";
  button.textContent = "Muat di browser";
  button.addEventListener("click", () => navigate(site.url).catch((error) => {
    statusEl.textContent = error.message || "Situs gagal dimuat.";
  }));
  card.append(title, desc, button);
  sites.append(card);
}

init();

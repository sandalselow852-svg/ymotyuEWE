import assert from "node:assert/strict";
import "../public/ig-story-engine.js";

const engine = globalThis.RotiInstagramEngine;
assert.ok(engine, "hidden Roti Instagram engine is registered");
assert.equal(engine.normalizeUsername("@contoh.user"), "contoh.user");
assert.equal(engine.normalizeUsername("https://www.instagram.com/contoh_user/"), "contoh_user");
assert.equal(engine.normalizeUsername("instagram.com/stories/contoh123/987654/"), "contoh123");
assert.equal(engine.normalizeUsername("https://instagr.am/namapublik/"), "namapublik");
assert.throws(() => engine.normalizeUsername("https://www.instagram.com/reel/ABC123/"), /bukan link postingan\/Reel/);
assert.throws(() => engine.normalizeUsername("https://example.com/namapublik/"), /Username Instagram tidak valid|Gunakan username/i);
assert.throws(() => engine.normalizeUsername(""), /Masukkan username/);

let seen;
const direct = await engine.fetchStories("@akun_publik", {
  api: async (params) => { seen = params; return { items: [{ type: "image", url: "https://cdninstagram.com/test.jpg" }] }; }
});
assert.deepEqual(seen, { a: "story", p: "instagram", q: "akun_publik" });
assert.equal(direct.items.length, 1);

let finishArgs;
const completed = await engine.fetchStories("https://instagram.com/akun/", {
  api: async () => ({ run: "job-123", ds: "story" }),
  finishJob: async (...args) => { finishArgs = args; return { items: [{ type: "video", url: "https://cdninstagram.com/test.mp4" }] }; }
});
assert.equal(finishArgs[1], "storyp");
assert.equal(completed.items[0].type, "video");

console.log("Roti Instagram helper tests: username parsing, URL validation, request routing, and async polling passed.");

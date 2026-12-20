// Tells Bing (and the other IndexNow engines) that every page in sitemap.xml has changed.
// ChatGPT search leans on Bing's index, so run this after each deploy.
//   node site-src/indexnow.mjs          shows what would be sent
//   node site-src/indexnow.mjs --send   checks the key file is live, then sends
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const projectDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const host = "twilock.com";

const keyFile = (await readdir(projectDir)).find((name) => /^[0-9a-f]{32}\.txt$/.test(name));
if (!keyFile) throw new Error("No IndexNow key file at the site root. Run npm run build first.");
const key = keyFile.replace(/\.txt$/, "");
if ((await readFile(path.join(projectDir, keyFile), "utf8")).trim() !== key) throw new Error(`${keyFile} does not contain its own key`);

const sitemap = await readFile(path.join(projectDir, "sitemap.xml"), "utf8");
const urlList = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1].trim());
if (!urlList.length) throw new Error("sitemap.xml has no <loc> entries");
const keyLocation = `https://${host}/${keyFile}`;
const body = { host, key, keyLocation, urlList };

if (!process.argv.includes("--send")) {
  console.log(`Dry run. Would send ${urlList.length} URLs for ${host} with key file ${keyLocation}:`);
  urlList.forEach((url) => console.log(`  ${url}`));
  console.log("Add --send to submit.");
  process.exit(0);
}

const live = await fetch(keyLocation, { redirect: "manual" });
const liveText = live.ok ? (await live.text()).trim() : "";
if (liveText !== key) throw new Error(`${keyLocation} is not live yet (HTTP ${live.status}). Deploy first, then send.`);

const response = await fetch("https://api.indexnow.org/indexnow", {
  method: "POST",
  headers: { "Content-Type": "application/json; charset=utf-8" },
  body: JSON.stringify(body),
});
console.log(`IndexNow answered HTTP ${response.status} for ${urlList.length} URLs (200 or 202 means accepted).`);
if (![200, 202].includes(response.status)) {
  console.log(await response.text());
  process.exit(1);
}

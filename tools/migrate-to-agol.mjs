// Copy public StoryMaps (with their theme, web maps and one hosted feature layer) from the
// RUG ArcGIS Enterprise portal (geo.rug.nl, reachable only inside the RUG network) to
// ArcGIS Online, so visitors outside the RUG network can open them.
//
// Usage: node tools/migrate-to-agol.mjs <token-file> <map-file>
//   <token-file>  written by tools/agol-login.mjs (secret, keep out of git)
//   <map-file>    JSON with old id -> new id; re-running skips what it already holds
//
// The source items are read anonymously (they are public); nothing on geo.rug.nl changes.
// Run it from a PC inside the RUG network (or on the VPN).
import fs from "node:fs";

const [tokenFile, mapFile] = process.argv.slice(2);
if (!tokenFile || !mapFile) { console.error("usage: node tools/migrate-to-agol.mjs <token-file> <map-file>"); process.exit(2); }
const tok = JSON.parse(fs.readFileSync(tokenFile, "utf8"));
const T = `${tok.portal}/sharing/rest`;
const USER = tok.username;
const S = "https://geo.rug.nl/portal/sharing/rest";
const SRC_SERVICE = "https://geo.rug.nl/server/rest/services/Hosted/Nigeria_Flood_MVD/FeatureServer";
const SRC_SERVICE_ITEM = "259de0751411427eb7eeae1f2b79e765";
const THEME = "0e533243cac54d0dbe9bf535e3ecce8c";
const WEBMAPS = ["4351cbd657ae49c5b1c77d442641bab1", "22013985eb614f78bf623a1834a9ac21", "4c1627bc309a49f59e6f3b0d43cdc0df"];
const STORIES = ["9347d1c4d9a149388d5506498363f0b0", "cb611b3499a44202bc8ef85ddd0820f9"];

const map = fs.existsSync(mapFile) ? JSON.parse(fs.readFileSync(mapFile, "utf8")) : {};
map.resources ??= {};
const save = () => fs.writeFileSync(mapFile, JSON.stringify(map, null, 2));

async function getJson(url) {
  const r = await fetch(url);
  const j = await r.json();
  if (j.error) throw new Error(`${url.replace(/token=[^&]*/, "token=X")}: ${j.error.message}`);
  return j;
}
async function getBytes(url) {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`${url}: HTTP ${r.status}`);
  return Buffer.from(await r.arrayBuffer());
}
async function post(url, params, files = {}) {
  const fd = new FormData();
  for (const [k, v] of Object.entries({ f: "json", ...params })) {
    if (v !== undefined && v !== null) fd.append(k, typeof v === "string" ? v : JSON.stringify(v));
  }
  const mime = { jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", gif: "image/gif", json: "application/json",
    mp4: "video/mp4", mp3: "audio/mpeg", svg: "image/svg+xml", webp: "image/webp" };
  for (const [k, { name, data }] of Object.entries(files)) {
    const type = mime[name.split(".").pop().toLowerCase()] || "application/octet-stream";
    fd.append(k, new Blob([data], { type }), name);
  }
  const r = await fetch(url, { method: "POST", body: fd, headers: { "X-Esri-Authorization": `Bearer ${tok.access_token}` } });
  const text = await r.text();
  let j;
  try { j = JSON.parse(text); } catch { throw new Error(`${url}: HTTP ${r.status} ${text.slice(0, 200)}`); }
  if (j.error) throw new Error(`${url}: ${j.error.message} ${JSON.stringify(j.error.details || "")}`);
  return j;
}
const itemParams = (it) => ({
  title: it.title, tags: (it.tags || []).join(","), snippet: it.snippet || "", description: it.description || "",
  accessInformation: it.accessInformation || "", licenseInfo: it.licenseInfo || "",
  extent: it.extent?.length ? it.extent.flat().join(",") : "",
  culture: it.culture || "",
});
async function thumbnailOf(id, it) {
  if (!it.thumbnail) return {};
  const data = await getBytes(`${S}/content/items/${id}/info/${it.thumbnail}`);
  return { thumbnail: { name: it.thumbnail.split("/").pop(), data } };
}
// Replace every old item id (and the old service url) in a text with its new value.
function remap(text) {
  for (const [oldId, newId] of Object.entries(map)) {
    if (/^[0-9a-f]{32}$/.test(oldId)) text = text.split(oldId).join(newId);
  }
  if (map.serviceUrl) text = text.split(SRC_SERVICE).join(map.serviceUrl);
  return text;
}

// --- 1. Hosted feature layer -------------------------------------------------
async function copyService() {
  if (map[SRC_SERVICE_ITEM] && map.featuresDone) { console.log("service: already copied", map[SRC_SERVICE_ITEM]); return; }
  const svc = await getJson(`${SRC_SERVICE}?f=json`);
  const srcItem = await getJson(`${S}/content/items/${SRC_SERVICE_ITEM}?f=json`);
  const layers = await Promise.all(svc.layers.map((l) => getJson(`${SRC_SERVICE}/${l.id}?f=json`)));

  if (!map[SRC_SERVICE_ITEM]) {
    let name = "Nigeria_Flood_MVD";
    const avail = await post(`${T}/portals/self/isServiceNameAvailable`, { name, type: "Feature Service" });
    if (!avail.available) name = `Nigeria_Flood_MVD_${Date.now().toString(36)}`;
    const created = await post(`${T}/content/users/${USER}/createService`, {
      outputType: "featureService",
      createParameters: {
        name, serviceDescription: svc.serviceDescription || "", hasStaticData: true,
        maxRecordCount: 2000, supportedQueryFormats: "JSON", capabilities: "Query",
        spatialReference: svc.spatialReference, initialExtent: svc.initialExtent, fullExtent: svc.fullExtent,
        allowGeometryUpdates: true, units: svc.units || "esriMeters",
        xssPreventionInfo: { xssPreventionEnabled: true, xssPreventionRule: "InputOnly", xssInputRule: "rejectInvalid" },
      },
    });
    map[SRC_SERVICE_ITEM] = created.itemId;
    map.serviceUrl = created.serviceurl || created.serviceUrl;
    save();
    console.log("service: created", created.itemId, map.serviceUrl);

    const keep = ["id", "name", "type", "geometryType", "displayField", "description", "copyrightText", "defaultVisibility",
      "objectIdField", "typeIdField", "types", "templates", "drawingInfo", "extent", "minScale", "maxScale", "hasZ", "hasM", "indexes"];
    const defs = layers.map((l) => {
      const d = Object.fromEntries(keep.filter((k) => l[k] !== undefined).map((k) => [k, l[k]]));
      d.fields = l.fields.filter((f) => !/^shape__(length|area)$/i.test(f.name) && f.type !== "esriFieldTypeGeometry");
      d.indexes = (l.indexes || []).filter((ix) => !/shape__|shape$/i.test(ix.fields || ""));
      d.hasAttachments = false;
      d.capabilities = "Query";
      d.supportedQueryFormats = "JSON";
      return d;
    });
    const adminUrl = map.serviceUrl.replace("/rest/services/", "/rest/admin/services/");
    await post(`${adminUrl}/addToDefinition`, { addToDefinition: { layers: defs } });
    console.log("service: layers defined", defs.map((d) => d.name).join(", "));
    await post(`${T}/content/users/${USER}/items/${map[SRC_SERVICE_ITEM]}/update`,
      { ...itemParams(srcItem), typeKeywords: "" }, await thumbnailOf(SRC_SERVICE_ITEM, srcItem));
  }

  for (const l of layers) {
    const drop = new Set(l.fields.filter((f) => /^shape__(length|area)$/i.test(f.name)).map((f) => f.name));
    drop.add(l.objectIdField);
    const total = (await getJson(`${SRC_SERVICE}/${l.id}/query?where=1%3D1&returnCountOnly=true&f=json`)).count;
    const have = (await getJson(`${map.serviceUrl}/${l.id}/query?where=1%3D1&returnCountOnly=true&f=json&token=${tok.access_token}`)).count;
    if (have === total) { console.log(`layer ${l.id}: ${have}/${total} already there`); continue; }
    if (have !== 0) throw new Error(`layer ${l.id} holds ${have} of ${total} features: empty it before re-running`);
    let added = 0;
    for (let off = 0; off < total; off += 1000) {
      const page = await getJson(`${SRC_SERVICE}/${l.id}/query?` + new URLSearchParams({
        where: "1=1", outFields: "*", returnGeometry: "true", orderByFields: l.objectIdField,
        resultOffset: String(off), resultRecordCount: "1000", outSR: "102100", f: "json",
      }));
      const feats = page.features.map((ft) => ({
        geometry: ft.geometry,
        attributes: Object.fromEntries(Object.entries(ft.attributes).filter(([k]) => !drop.has(k))),
      }));
      for (let i = 0; i < feats.length; i += 250) {
        const res = await post(`${map.serviceUrl}/${l.id}/addFeatures`, { features: feats.slice(i, i + 250), rollbackOnFailure: "true" });
        const bad = res.addResults.filter((x) => !x.success);
        if (bad.length) throw new Error(`layer ${l.id}: ${bad.length} features failed: ${JSON.stringify(bad[0].error)}`);
        added += res.addResults.length;
      }
    }
    console.log(`layer ${l.id} (${l.name}): added ${added}/${total}`);
    if (added !== total) throw new Error(`layer ${l.id}: count mismatch`);
  }
  map.featuresDone = true;
  save();
}

// --- 2. Generic item copy (data JSON + resources + thumbnail) ---------------------
async function copyItem(id, { type, keepTypeKeywords = true, url } = {}) {
  const it = await getJson(`${S}/content/items/${id}?f=json`);
  const dataText = await (await fetch(`${S}/content/items/${id}/data`)).text();
  if (!map[id]) {
    const created = await post(`${T}/content/users/${USER}/addItem`, {
      ...itemParams(it), type: type || it.type,
      typeKeywords: keepTypeKeywords ? (it.typeKeywords || []).join(",") : "",
      text: remap(dataText),
    }, await thumbnailOf(id, it));
    map[id] = created.id;
    save();
    console.log(`${it.type} "${it.title}": created ${created.id}`);
  } else {
    await post(`${T}/content/users/${USER}/items/${map[id]}/update`, { text: remap(dataText) });
    console.log(`${it.type} "${it.title}": data refreshed in ${map[id]}`);
  }
  if (url) await post(`${T}/content/users/${USER}/items/${map[id]}/update`, { url: url(map[id]) });

  const list = await getJson(`${S}/content/items/${id}/resources?f=json&num=1000`);
  map.resources[id] ??= [];
  for (const r of list.resources) {
    if (map.resources[id].includes(r.resource)) continue;
    let data = await getBytes(`${S}/content/items/${id}/resources/${r.resource.split("/").map(encodeURIComponent).join("/")}`);
    if (r.resource.endsWith(".json")) data = Buffer.from(remap(data.toString("utf8")), "utf8");
    const parts = r.resource.split("/");
    const fileName = parts.pop();
    await post(`${T}/content/users/${USER}/items/${map[id]}/addResources`,
      { fileName, resourcesPrefix: parts.join("/") || undefined, access: "inherit" },
      { file: { name: fileName, data } });
    map.resources[id].push(r.resource);
    save();
  }
  console.log(`  resources: ${map.resources[id].length}/${list.resources.length}`);
  return map[id];
}

async function share(ids) {
  for (const id of ids) {
    await post(`${T}/content/users/${USER}/items/${id}/share`, { everyone: "true", org: "true" });
  }
  console.log("shared publicly:", ids.length, "items");
}

await copyService();
await copyItem(THEME);
for (const w of WEBMAPS) await copyItem(w);
for (const s of STORIES) await copyItem(s, { url: (nid) => `https://storymaps.arcgis.com/stories/${nid}` });
await share([map[SRC_SERVICE_ITEM], map[THEME], ...WEBMAPS.map((w) => map[w]), ...STORIES.map((s) => map[s])]);
console.log("done");

// One-off fixes on the Waddenland 2 hub site and the Cloud Trees story (11 Dec 2026):
//  - home page "Learn More" buttons pointed at the other hub site (mvd-address-data-management-site);
//    they now point at Waddenland 2's own pages (relative /pages/... links)
//  - footer phone link dialled tel:555-555-5555 while showing +31 6 4098 8442
//  - Cloud Trees linked the Dredging story on geo.rug.nl (RUG network only); now the ArcGIS Online copy
// Usage: node tools/fix-waddenland-links.mjs <token-file> <backup-dir>
// Every changed item's data and JSON resources are saved to <backup-dir> first.
import fs from "node:fs";
import path from "node:path";

const [tokenFile, backupDir] = process.argv.slice(2);
const tok = JSON.parse(fs.readFileSync(tokenFile, "utf8"));
const R = `${tok.portal}/sharing/rest`;
const USER = tok.username;
const auth = { headers: { "X-Esri-Authorization": `Bearer ${tok.access_token}` } };

const edits = [
  {
    id: "e1821749debe49e284316e5dbc497f0f", name: "waddenland-2-site",
    replace: [
      ["https://mvd-address-data-management-site-rug.hub.arcgis.com/pages/", "/pages/"],
      ["tel:555-555-5555", "tel:+31640988442"],
    ],
  },
  {
    id: "8ca819ec14c74ed4bda8876aae98285e", name: "cloud-trees-story",
    replace: [[
      "https://geo.rug.nl/portal/apps/storymaps/stories/cb611b3499a44202bc8ef85ddd0820f9",
      "https://storymaps.arcgis.com/stories/01210c057f034d888e60e19071b848af",
    ]],
  },
];

async function getText(url) {
  const r = await fetch(url, auth);
  if (!r.ok) throw new Error(`${url}: HTTP ${r.status}`);
  return r.text();
}
async function post(url, params, files = {}) {
  const fd = new FormData();
  for (const [k, v] of Object.entries({ f: "json", ...params })) fd.append(k, v);
  for (const [k, { name, data }] of Object.entries(files)) fd.append(k, new Blob([data], { type: "application/json" }), name);
  const j = await (await fetch(url, { method: "POST", body: fd, ...auth })).json();
  if (j.error) throw new Error(`${url}: ${j.error.message}`);
  return j;
}
const apply = (text, pairs) => {
  let n = 0;
  for (const [a, b] of pairs) { n += text.split(a).length - 1; text = text.split(a).join(b); }
  return [text, n];
};

fs.mkdirSync(backupDir, { recursive: true });
for (const e of edits) {
  const data = await getText(`${R}/content/items/${e.id}/data?f=json`);
  fs.writeFileSync(path.join(backupDir, `${e.name}-data.json`), data);
  const [newData, n] = apply(data, e.replace);
  if (n) await post(`${R}/content/users/${USER}/items/${e.id}/update`, { text: newData });
  console.log(`${e.name}: item data, ${n} replacements`);

  const list = JSON.parse(await getText(`${R}/content/items/${e.id}/resources?f=json&num=1000`));
  for (const r of list.resources.filter((x) => x.resource.endsWith(".json"))) {
    const body = await getText(`${R}/content/items/${e.id}/resources/${r.resource}`);
    const [nb, m] = apply(body, e.replace);
    if (!m) continue;
    fs.writeFileSync(path.join(backupDir, `${e.name}-${r.resource.replace(/\//g, "_")}`), body);
    const parts = r.resource.split("/");
    const fileName = parts.pop();
    await post(`${R}/content/users/${USER}/items/${e.id}/updateResources`,
      { fileName, ...(parts.length ? { resourcesPrefix: parts.join("/") } : {}) }, { file: { name: fileName, data: nb } });
    console.log(`${e.name}: resource ${r.resource}, ${m} replacements`);
  }
}
console.log("done");

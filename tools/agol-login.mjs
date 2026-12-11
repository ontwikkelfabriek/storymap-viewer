// Sign in to ArcGIS Online with OAuth 2.0 + PKCE and save the token to a local file.
// Usage: node tools/agol-login.mjs <portal-url> <client-id> <token-file>
// e.g.   node tools/agol-login.mjs https://rug.maps.arcgis.com 1e25jqLuGGFpgZUy C:/tmp/agol-token.json
// The client id belongs to an "OAuth 2.0 credentials" item whose redirect URL is
// http://localhost:8765/callback. Open the printed URL in a browser where you are signed in.
// The token file is a secret: keep it out of git.
import http from "node:http";
import crypto from "node:crypto";
import fs from "node:fs";

const [portal, clientId, tokenFile] = process.argv.slice(2);
if (!portal || !clientId || !tokenFile) {
  console.error("usage: node tools/agol-login.mjs <portal-url> <client-id> <token-file>");
  process.exit(2);
}
const redirect = "http://localhost:8765/callback";
const verifier = crypto.randomBytes(48).toString("base64url");
const challenge = crypto.createHash("sha256").update(verifier).digest("base64url");
const state = crypto.randomBytes(12).toString("hex");
const auth = `${portal}/sharing/rest/oauth2/authorize?` + new URLSearchParams({
  client_id: clientId, response_type: "code", redirect_uri: redirect, state,
  code_challenge: challenge, code_challenge_method: "S256", expiration: "20160",
});

const server = http.createServer(async (req, res) => {
  const u = new URL(req.url, redirect);
  if (u.pathname !== "/callback") { res.writeHead(404).end(); return; }
  if (u.searchParams.get("state") !== state || !u.searchParams.get("code")) {
    res.writeHead(400).end("Sign-in failed: " + (u.searchParams.get("error_description") || "bad state"));
    return;
  }
  const r = await fetch(`${portal}/sharing/rest/oauth2/token`, {
    method: "POST",
    body: new URLSearchParams({
      client_id: clientId, grant_type: "authorization_code", code: u.searchParams.get("code"),
      redirect_uri: redirect, code_verifier: verifier,
    }),
  });
  const t = await r.json();
  if (!t.access_token) {
    res.writeHead(500).end("Token exchange failed");
    console.error("token exchange failed:", t.error?.message || "unknown");
    process.exit(1);
  }
  fs.writeFileSync(tokenFile, JSON.stringify({ portal, clientId, ...t, obtained: Date.now() }));
  res.writeHead(200, { "content-type": "text/plain" }).end("Signed in. You can close this tab.");
  console.log("signed in as", t.username, "- token saved");
  server.close();
});
server.listen(8765, "127.0.0.1", () => console.log("open:", auth));

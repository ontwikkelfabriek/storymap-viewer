// Debug helper: attach to a browser tab over the DevTools protocol (e.g. Brave on
// an Android phone via `adb forward tcp:9333 localabstract:chrome_devtools_remote`),
// reload it, and print failed requests, console errors and blocked frames.
// Usage: node tools/cdp-probe.mjs <ws-url> [seconds]
const [ws, secs = "20"] = process.argv.slice(2);
const sock = new WebSocket(ws);
let id = 0;
const send = (method, params = {}) => sock.send(JSON.stringify({ id: ++id, method, params }));
const reqs = new Map();
sock.onopen = () => {
  send("Network.enable"); send("Log.enable"); send("Runtime.enable"); send("Page.enable");
  send("Target.setAutoAttach", { autoAttach: true, waitForDebuggerOnStart: false, flatten: true });
  setTimeout(() => send("Page.reload", { ignoreCache: true }), 500);
  setTimeout(() => { sock.close(); process.exit(0); }, Number(secs) * 1000);
};
sock.onmessage = (e) => {
  const m = JSON.parse(e.data);
  const p = m.params || {};
  switch (m.method) {
    case "Network.requestWillBeSent": reqs.set(p.requestId, p.request.url); break;
    case "Network.responseReceived":
      if (p.type === "Document" || p.response.status >= 400)
        console.log("RESP", p.response.status, p.type, p.response.url.slice(0, 140),
          JSON.stringify(Object.fromEntries(Object.entries(p.response.headers).filter(([k]) => /frame|security-policy|cross-origin/i.test(k)))));
      break;
    case "Network.loadingFailed":
      console.log("FAIL", p.type, p.errorText, p.blockedReason || "", p.corsErrorStatus ? JSON.stringify(p.corsErrorStatus) : "", (reqs.get(p.requestId) || "").slice(0, 140));
      break;
    case "Log.entryAdded": console.log("LOG", p.entry.level, p.entry.source, p.entry.text.slice(0, 200), p.entry.url || ""); break;
    case "Runtime.exceptionThrown": console.log("EXC", p.exceptionDetails.text, p.exceptionDetails.exception?.description?.slice(0, 200)); break;
    case "Target.attachedToTarget": console.log("ATTACHED", p.targetInfo.type, p.targetInfo.url.slice(0, 140)); break;
  }
};

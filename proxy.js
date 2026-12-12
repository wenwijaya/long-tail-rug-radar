// Optional key-safe proxy: serves index.html and forwards /cg/* to the
// CoinGecko API on-chain endpoints with COINGECKO_API_KEY from the environment,
// so the key never reaches the browser. Zero dependencies (Node >= 18).
//   COINGECKO_API_KEY=... node proxy.js   ->  http://localhost:8787
// Then point the frontend's cgGet() base at /cg (see README).
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
const KEY = process.env.COINGECKO_API_KEY || "";
const PORT = process.env.PORT || 8787;
createServer(async (req, res) => {
  const url = new URL(req.url, "http://x");
  if (url.pathname.startsWith("/cg/")) {
    if (!KEY) { res.writeHead(501, {"content-type":"application/json"});
      return res.end(JSON.stringify({error:"COINGECKO_API_KEY not set"})); }
    const path = url.pathname.slice(3) + url.search;
    for (const [host, hdr] of [["https://pro-api.coingecko.com/api/v3/onchain","x-cg-pro-api-key"],
                               ["https://api.coingecko.com/api/v3/onchain","x-cg-demo-api-key"]]) {
      const r = await fetch(host + path, { headers: { [hdr]: KEY, accept: "application/json" } });
      if (r.ok) { res.writeHead(200, {"content-type":"application/json"});
        return res.end(await r.text()); }
    }
    res.writeHead(502, {"content-type":"application/json"});
    return res.end(JSON.stringify({error:"CoinGecko rejected the key on pro and demo hosts"}));
  }
  try { const html = await readFile(new URL("./index.html", import.meta.url));
    res.writeHead(200, {"content-type":"text/html; charset=utf-8"}); res.end(html);
  } catch { res.writeHead(404); res.end("not found"); }
}).listen(PORT, () => console.log("rug-radar proxy on http://localhost:" + PORT));

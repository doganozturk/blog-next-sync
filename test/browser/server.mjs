import { createServer } from "node:http";
import sirv from "sirv";

// Only serve paths present in the export. Extension guessing can hide broken links.
const serve = sirv("out", {
  extensions: [],
  setHeaders(response, path) {
    if (path.endsWith(".xml")) response.setHeader("Content-Type", "application/xml");
  },
});

const server = createServer((request, response) => {
  // Next.js emits $ in route filenames. sirv's decodeURI leaves %24 encoded.
  const [path] = request.url.split("?");
  request.url = path.replaceAll("%24", "$").replace(/\/$/, "/index.html");
  serve(request, response);
});

server.listen(Number(process.argv[2] ?? 8830), "127.0.0.1", () => {
  console.log(`http://127.0.0.1:${server.address().port}`);
});

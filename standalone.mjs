import fs from "node:fs";
const read = (p) => fs.readFileSync("dist/" + p, "utf8");
const encoded = (p) => fs.readFileSync("dist/" + p).toString("base64");
let html = read("index.html");
let js = read(html.match(/src="\/(assets\/[^"]+.js)"/)[1]);
const css = read(html.match(/href="\/(assets\/[^"]+.css)"/)[1]).replace(
  /url\(\/([^)]*)\)/g,
  (_, p) =>
    "url(data:" +
    (p.endsWith("png") ? "image/png" : "font/woff2") +
    ";base64," +
    encoded(p) +
    ")",
);
const logo = "data:image/svg+xml;base64," + encoded("leaf.svg");
const setup = `let assets;window.ocrAssets=()=>assets??={
workerPath:URL.createObjectURL(new Blob(['self.fetch=async()=>new Response(Uint8Array.from(atob("${encoded("eng.traineddata.gz")}"),c=>c.charCodeAt(0)));',atob("${encoded("tesseract-core-lstm.wasm.js")}"),";\\n",atob("${encoded("worker.min.js")}")],{type:"application/javascript"}))}`;
html = html
  .replace(/<script .*?<\/script>/, "")
  .replace(/<link rel="stylesheet"[^>]*>/, () => "<style>" + css + "</style>")
  .replace(
    "</body>",
    () =>
      "<script>" +
      setup +
      '</script><script type="module">' +
      js.replace(/<\/script/gi, "<\\/script") +
      "</script></body>",
  )
  .replaceAll("/leaf.svg", logo);
fs.writeFileSync("Sprout.html", html);

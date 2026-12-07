/**
 * Генерує frontend/public/sitemap.xml з бекенду під час білду.
 * Бекенд завжди віддає актуальний список сторінок/статей з БД.
 */
const fs = require("fs");
const path = require("path");
const https = require("https");
const http = require("http");

const PUBLIC_SITE = (process.env.PUBLIC_SITE_URL || "https://www.elite-master.com.ua").replace(/\/$/, "");
const BACKEND = (process.env.REACT_APP_BACKEND_URL || process.env.BACKEND_URL || "").replace(/\/$/, "");
const OUT = path.join(__dirname, "..", "public", "sitemap.xml");

function fetchText(url) {
  return new Promise((resolve, reject) => {
    const lib = url.startsWith("https") ? https : http;
    const req = lib.get(url, { timeout: 20000, headers: { Accept: "application/xml,text/xml,*/*" } }, (res) => {
      if (res.statusCode && res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        fetchText(res.headers.location).then(resolve, reject);
        return;
      }
      if (res.statusCode !== 200) {
        reject(new Error(`HTTP ${res.statusCode} for ${url}`));
        return;
      }
      const chunks = [];
      res.on("data", (c) => chunks.push(c));
      res.on("end", () => resolve(Buffer.concat(chunks).toString("utf8")));
    });
    req.on("error", reject);
    req.on("timeout", () => {
      req.destroy();
      reject(new Error(`Timeout fetching ${url}`));
    });
  });
}

function rewriteLocs(xml) {
  // Будь-який host у <loc> замінюємо на публічний домен сайту
  return xml.replace(/<loc>\s*https?:\/\/[^/]+/g, `<loc>${PUBLIC_SITE}`);
}

async function main() {
  if (!BACKEND) {
    console.warn("[sitemap] REACT_APP_BACKEND_URL / BACKEND_URL не задані — пропускаю генерацію, лишаю існуючий public/sitemap.xml");
    return;
  }

  const url = `${BACKEND}/api/sitemap.xml`;
  console.log(`[sitemap] Завантажую ${url}`);
  console.log(`[sitemap] Публічний домен: ${PUBLIC_SITE}`);

  try {
    let xml = await fetchText(url);
    if (!xml.includes("<urlset") && !xml.includes("<sitemapindex")) {
      throw new Error("Відповідь не схожа на sitemap XML");
    }
    xml = rewriteLocs(xml);
    fs.mkdirSync(path.dirname(OUT), { recursive: true });
    fs.writeFileSync(OUT, xml, "utf8");
    const count = (xml.match(/<url>/g) || []).length;
    console.log(`[sitemap] Записано ${OUT} (${count} URL)`);
  } catch (err) {
    console.warn(`[sitemap] Не вдалося оновити sitemap: ${err.message}`);
    if (fs.existsSync(OUT)) {
      console.warn("[sitemap] Залишаю попередній public/sitemap.xml");
      return;
    }
    // Мінімальний fallback, щоб білд не падав без файлу
    const fallback = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url><loc>${PUBLIC_SITE}/</loc></url>\n</urlset>\n`;
    fs.writeFileSync(OUT, fallback, "utf8");
    console.warn("[sitemap] Записано мінімальний fallback sitemap");
  }
}

main();

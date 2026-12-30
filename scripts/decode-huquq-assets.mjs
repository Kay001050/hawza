// فكّ أصول قسم رسالة الحقوق الثنائية (صور وخطوط) من ملفات .b64
// تُدفع الثنائيات نصيًا بصيغة base64 لأن أدوات الدفع نصية UTF-8،
// ويُشغَّل هذا السكربت أمرَ بناء Netlify قبل النشر فيولّد الملفات
// الأصلية (.webp/.png/.woff2) في مواضعها داخل huquq/.
// بلا أي اعتماديات: Node وحده.
import { readdirSync, readFileSync, writeFileSync, statSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "huquq");
let count = 0;
let bytes = 0;
const pdfParts = [];

function walk(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) {
      walk(path);
    } else if (/^risalat-al-huquq\.pdf\.\d{3}\.b64$/.test(entry.name)) {
      pdfParts.push(path);
    } else if (entry.name.endsWith(".b64")) {
      const target = path.slice(0, -".b64".length);
      const data = Buffer.from(readFileSync(path, "utf8").trim(), "base64");
      if (data.length === 0) throw new Error(`ملف فارغ بعد الفك: ${path}`);
      writeFileSync(target, data);
      count += 1;
      bytes += data.length;
    }
  }
}

if (!statSync(root).isDirectory()) throw new Error(`مجلد القسم غير موجود: ${root}`);
walk(root);
if (pdfParts.length) {
  pdfParts.sort();
  const data = Buffer.from(pdfParts.map((f) => readFileSync(f, "utf8").trim()).join(""), "base64");
  if (data.length === 0) throw new Error("ملف الكتاب فارغ بعد الفك");
  writeFileSync(join(root, "risalat-al-huquq.pdf"), data);
  count += 1;
  bytes += data.length;
}
console.log(`huquq assets decoded: ${count} files, ${bytes} bytes`);

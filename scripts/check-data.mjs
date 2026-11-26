import fs from "fs";
import path from "path";

let hasError = false;

function checkModpacks() {
  const filePath = path.resolve("src/data/modpacks.json");
  if (!fs.existsSync(filePath)) {
    console.error(`[ERROR] File not found: ${filePath}`);
    process.exit(1);
  }

  const raw = fs.readFileSync(filePath, "utf8");
  const modpacks = JSON.parse(raw);
  const ids = new Set();

  console.log(`Checking ${modpacks.length} modpacks...`);

  for (const m of modpacks) {
    // 1. Check ID
    if (!m.id || typeof m.id !== "string") {
      console.error(`[ERROR] Modpack missing ID`);
      hasError = true;
    } else {
      if (!/^[a-z0-9-]+$/.test(m.id)) {
        console.error(`[ERROR] Invalid ID format (must be a-z0-9-): "${m.id}"`);
        hasError = true;
      }
      if (ids.has(m.id)) {
        console.error(`[ERROR] Duplicate modpack ID: "${m.id}"`);
        hasError = true;
      }
      ids.add(m.id);
    }

    // 2. Check Downloads
    if (!Array.isArray(m.downloads) || m.downloads.length === 0) {
      console.error(`[ERROR] Modpack "${m.id}" has no downloads`);
      hasError = true;
    } else {
      for (const d of m.downloads) {
        if (!d.url || !d.url.startsWith("https://")) {
          console.error(`[ERROR] Modpack "${m.id}" has invalid URL: "${d.url}"`);
          hasError = true;
        }
        if (/\s/.test(d.url)) {
          console.error(`[ERROR] Modpack "${m.id}" URL contains raw spaces: "${d.url}"`);
          hasError = true;
        }
      }
    }

    // 3. Check Image
    if (m.image) {
      const imgPath = m.image.startsWith("/") ? m.image.slice(1) : m.image;
      const pubPath = path.resolve("public", imgPath);
      const srcPath = path.resolve("src", imgPath);
      if (!fs.existsSync(pubPath) && !fs.existsSync(srcPath)) {
        console.warn(`[WARN] Modpack "${m.id}" referenced image not found: "${m.image}"`);
      }
    }
  }
}

function checkMods() {
  const filePath = path.resolve("src/data/mods.json");
  if (!fs.existsSync(filePath)) {
    console.error(`[ERROR] File not found: ${filePath}`);
    process.exit(1);
  }

  const raw = fs.readFileSync(filePath, "utf8");
  const modsData = JSON.parse(raw);
  const groupIds = new Set();
  const patchIds = new Set();

  console.log(`Checking mods.json...`);

  if (Array.isArray(modsData.patches)) {
    for (const p of modsData.patches) {
      if (!p.id || !/^[a-z0-9-]+$/.test(p.id)) {
        console.error(`[ERROR] Invalid patch ID: "${p.id}"`);
        hasError = true;
      }
      if (patchIds.has(p.id)) {
        console.error(`[ERROR] Duplicate patch ID: "${p.id}"`);
        hasError = true;
      }
      patchIds.add(p.id);

      if (!Array.isArray(p.appliesTo) || p.appliesTo.length === 0) {
        console.error(`[ERROR] Patch "${p.id}" appliesTo is empty`);
        hasError = true;
      }

      if (p.image) {
        const imgPath = p.image.startsWith("/") ? p.image.slice(1) : p.image;
        const pubPath = path.resolve("public", imgPath);
        const srcPath = path.resolve("src", imgPath);
        if (!fs.existsSync(pubPath) && !fs.existsSync(srcPath)) {
          console.warn(`[WARN] Patch "${p.id}" referenced image not found: "${p.image}"`);
        }
      }
    }
  }

  if (Array.isArray(modsData.groups)) {
    for (const g of modsData.groups) {
      if (!g.id || !/^[a-z0-9-]+$/.test(g.id)) {
        console.error(`[ERROR] Invalid group ID: "${g.id}"`);
        hasError = true;
      }
      if (groupIds.has(g.id)) {
        console.error(`[ERROR] Duplicate group ID: "${g.id}"`);
        hasError = true;
      }
      groupIds.add(g.id);

      if (g.image) {
        const imgPath = g.image.startsWith("/") ? g.image.slice(1) : g.image;
        const pubPath = path.resolve("public", imgPath);
        const srcPath = path.resolve("src", imgPath);
        if (!fs.existsSync(pubPath) && !fs.existsSync(srcPath)) {
          console.warn(`[WARN] Group "${g.id}" referenced image not found: "${g.image}"`);
        }
      }

      if (Array.isArray(g.patchIds)) {
        for (const pid of g.patchIds) {
          if (!patchIds.has(pid)) {
            console.error(`[ERROR] Group "${g.id}" references non-existent patch: "${pid}"`);
            hasError = true;
          }
        }
      }

      if (!Array.isArray(g.releases) || g.releases.length === 0) {
        console.error(`[ERROR] Group "${g.id}" releases is empty`);
        hasError = true;
      } else {
        for (const r of g.releases) {
          if (!r.minecraft) {
            console.error(`[ERROR] Group "${g.id}" release has empty minecraft version`);
            hasError = true;
          }
          if (Array.isArray(r.items)) {
            for (const item of r.items) {
              if (!item.url || !item.url.startsWith("https://")) {
                console.error(`[ERROR] Group "${g.id}" item "${item.name}" invalid URL: "${item.url}"`);
                hasError = true;
              }
              if (/\s/.test(item.url)) {
                console.error(`[ERROR] Group "${g.id}" item "${item.name}" URL contains spaces: "${item.url}"`);
                hasError = true;
              }
            }
          }
        }
      }
    }
  }
}

checkModpacks();
checkMods();

if (hasError) {
  console.error("Data check FAILED with errors!");
  process.exit(1);
} else {
  console.log("All data checks PASSED successfully!");
}

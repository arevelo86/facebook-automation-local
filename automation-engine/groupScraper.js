const fs = require("fs");
const path = require("path");

const GROUP_FILE = path.join(__dirname, "../storage/groups.json");

const delay = ms => new Promise(res => setTimeout(res, ms));

async function scrapeGroups(page) {

  console.log("🔎 Buscando grupos...");

  await page.goto("https://www.facebook.com/groups/feed/");

  await delay(5000);

  // Scroll automático
  for (let i = 0; i < 10; i++) {
    await page.mouse.wheel(0, 3000);
    await delay(3000);
  }

  // Extraer grupos
  const groups = await page.evaluate(() => {

    const links = document.querySelectorAll("a[href*='/groups/']");
    const results = [];

    links.forEach(link => {

      const name = link.innerText;
      const url = link.href;

      if (name && url.includes("/groups/")) {
        results.push({ name, url });
      }
    });

    return results;
  });

  return removeDuplicates(groups);
}

function removeDuplicates(groups) {

  const seen = new Set();

  return groups.filter(group => {
    if (seen.has(group.url)) return false;
    seen.add(group.url);
    return true;
  });
}

function saveGroups(groups) {

  fs.writeFileSync(GROUP_FILE, JSON.stringify(groups, null, 2));

  console.log(`✅ ${groups.length} grupos guardados`);
}

module.exports = {
  scrapeGroups,
  saveGroups
};

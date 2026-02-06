const fs = require("fs");
const path = require("path");

const HISTORY_FILE = path.join(__dirname, "../storage/history.json");

const delay = ms => new Promise(res => setTimeout(res, ms));

const randomDelay = (min, max) =>
  Math.floor(Math.random() * (max - min) + min);



// ==========================
// NORMALIZAR URL GRUPO
// ==========================

function normalizeGroupUrl(url) {

  const match = url.match(/facebook\.com\/groups\/([^\/\?]+)/);

  if (!match) return url;

  return `https://www.facebook.com/groups/${match[1]}`;
}



// ==========================
// HISTORIAL ROBUSTO
// ==========================

function saveHistory(entry) {

  let history = [];

  try {

    if (!fs.existsSync(HISTORY_FILE)) {
      fs.writeFileSync(HISTORY_FILE, "[]");
    }

    const raw = fs.readFileSync(HISTORY_FILE, "utf8");

    history = JSON.parse(raw);

    if (!Array.isArray(history)) history = [];

  } catch {
    console.log("⚠️ Historial corrupto. Reiniciando...");
    history = [];
  }

  history.push(entry);

  fs.writeFileSync(HISTORY_FILE, JSON.stringify(history, null, 2));
}



// ==========================
// CLICK SEGURO POR TEXTO
// ==========================

async function clickByText(page, texts) {

  return await page.evaluate((texts) => {

    function findClickable(el) {
      while (el) {
        if (el.getAttribute && el.getAttribute("role") === "button") return el;
        el = el.parentElement;
      }
      return null;
    }

    const elements = [...document.querySelectorAll("span, div")];

    for (const el of elements) {

      const text = el.innerText || "";

      if (texts.some(t => text.includes(t))) {

        const clickable = findClickable(el);

        if (clickable && clickable.offsetParent !== null) {
          clickable.click();
          return true;
        }
      }
    }

    return false;

  }, texts);
}



// ==========================
// ABRIR MODAL PUBLICACIÓN
// ==========================

async function openCreatePostModal(page) {

  console.log("🔎 Buscando botón crear publicación...");

  const opened = await clickByText(page, [
    "Escribe algo",
    "Write something",
    "Crear publicación",
    "Create post"
  ]);

  if (opened) {
    console.log("✅ Modal publicación abierto");
    await delay(3000);
  } else {
    console.log("⚠️ Composer directo detectado");
  }
}



// ==========================
// OBTENER TEXTBOX REAL
// ==========================

async function getVisibleTextbox(page) {

  const boxes = await page.$$('[role="textbox"]');

  for (let box of boxes.reverse()) {

    if (await box.isVisible()) return box;
  }

  throw new Error("No textbox visible");
}



// ==========================
// CONFIRMAR PUBLICACIÓN REAL
// ==========================

async function confirmPostClosed(page) {

  await delay(4000);

  const modal = await page.$('[role="dialog"]');

  return !modal;
}



// ==========================
// PUBLICAR EN GRUPO
// ==========================

async function publishToGroup(page, groupUrl, message) {

  const cleanUrl = normalizeGroupUrl(groupUrl);

  console.log(`📢 Publicando en ${cleanUrl}`);

  try {

    await page.goto(cleanUrl, { waitUntil: "domcontentloaded" });

    await delay(randomDelay(5000, 8000));

    await openCreatePostModal(page);

    const textbox = await getVisibleTextbox(page);

    await textbox.click();

    await delay(randomDelay(1000, 2000));

    await textbox.fill(message);

    await delay(randomDelay(1500, 3000));

    let published = false;

    // Método CTRL + ENTER
    try {

      await page.keyboard.press("Control+Enter");

      if (await confirmPostClosed(page)) {
        published = true;
      }

    } catch {}

    // Método botón publicar
    if (!published) {

      console.log("🔎 Buscando botón publicar...");

      const clicked = await clickByText(page, [
        "Publicar",
        "Post",
        "Compartir",
        "Share",
        "Enviar"
      ]);

      if (clicked) {

        await delay(4000);

        if (await confirmPostClosed(page)) {
          published = true;
        }
      }
    }

    if (!published) {
      throw new Error("No se pudo confirmar publicación");
    }

    console.log("✅ Publicación enviada");

    return { success: true };

  } catch (error) {

    console.log("❌ Error publicando:", error.message);

    return {
      success: false,
      error: error.message
    };
  }
}



// ==========================
// RETRY SYSTEM
// ==========================

async function publishWithRetry(page, group, message, retries = 2) {

  for (let attempt = 1; attempt <= retries; attempt++) {

    console.log(`🔁 Intento ${attempt}`);

    const result = await publishToGroup(page, group.url, message);

    if (result.success) return result;

    await delay(randomDelay(4000, 7000));
  }

  return { success: false };
}



// ==========================
// PUBLICADOR POR LOTES
// ==========================

async function publishBatch(page, groups, message, accountName = "default") {

  const BATCH_SIZE = 9;

  for (let i = 0; i < groups.length; i += BATCH_SIZE) {

    const batch = groups.slice(i, i + BATCH_SIZE);

    console.log(`🚀 Publicando lote ${i / BATCH_SIZE + 1}`);

    for (const group of batch) {

      const result = await publishWithRetry(page, group, message);

      saveHistory({
        account: accountName,
        group: group.name,
        url: group.url,
        success: result.success,
        error: result.error || null,
        date: new Date().toISOString()
      });

      await delay(randomDelay(45000, 90000));
    }

    console.log("⏳ Esperando siguiente lote...");

    await delay(randomDelay(600000, 1200000));
  }
}



module.exports = {
  publishBatch
};

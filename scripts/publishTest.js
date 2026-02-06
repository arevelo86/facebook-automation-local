const fs = require("fs");
const path = require("path");

const { launchFacebook } = require("../automation-engine/facebookBot");
const { publishBatch } = require("../automation-engine/postPublisher");

const GROUP_FILE = path.join(__dirname, "../storage/groups.json");

async function run() {

  const message = `
🔥 Servicio Técnico Informático

✔ Reparación PC
✔ Seguridad informática
✔ Automatización IA

Escríbeme por interno.
`;

  const groups = JSON.parse(fs.readFileSync(GROUP_FILE));

  const { page } = await launchFacebook("cuenta1");

  await publishBatch(page, groups.slice(0, 9), message);
}

run();

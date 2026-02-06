const { chromium } = require("playwright");
const { createProfile } = require("./sessionManager");

async function launchFacebook(profileName) {

  const profilePath = createProfile(profileName);

  const context = await chromium.launchPersistentContext(profilePath, {
    headless: false,
    slowMo: 100 // simula humano
  });

  const page = await context.newPage();

  return { context, page };
}

module.exports = { launchFacebook };

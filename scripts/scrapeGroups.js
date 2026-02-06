const { launchFacebook } = require("../automation-engine/facebookBot");
const { scrapeGroups, saveGroups } = require("../automation-engine/groupScraper");

async function run() {

  const { page } = await launchFacebook("cuenta1");

  const groups = await scrapeGroups(page);

  saveGroups(groups);
}

run();

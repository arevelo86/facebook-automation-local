const { launchFacebook } = require("../automation-engine/facebookBot");
const { loginFacebook } = require("../automation-engine/loginFacebook");

async function test() {

  const { page } = await launchFacebook("cuenta1");

  await loginFacebook(page);
}

test();

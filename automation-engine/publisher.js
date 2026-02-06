// publisher.js
const delay = ms => new Promise(res => setTimeout(res, ms));

async function publishPost(page, groupUrl, text) {

  await page.goto(groupUrl);

  await delay(5000);

  await page.click('[role="textbox"]');

  await page.keyboard.type(text);

  await delay(2000);

  await page.keyboard.press("Control+Enter");

}

module.exports = { publishPost };

async function loginFacebook(page) {

  await page.goto("https://www.facebook.com");

  console.log("👉 Si no estás logueado, inicia sesión manualmente");

  await page.waitForTimeout(60000);

  console.log("✅ Sesión guardada");
}

module.exports = { loginFacebook };

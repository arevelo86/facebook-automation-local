const fs = require("fs");
const path = require("path");

const PROFILES_PATH = path.join(__dirname, "../profiles");

function ensureProfilesFolder() {
  if (!fs.existsSync(PROFILES_PATH)) {
    fs.mkdirSync(PROFILES_PATH);
  }
}

function createProfile(profileName) {
  ensureProfilesFolder();

  const profilePath = path.join(PROFILES_PATH, profileName);

  if (!fs.existsSync(profilePath)) {
    fs.mkdirSync(profilePath);
  }

  return profilePath;
}

function getProfiles() {
  ensureProfilesFolder();
  return fs.readdirSync(PROFILES_PATH);
}

module.exports = {
  createProfile,
  getProfiles
};

const fs = require("fs");
const path = require("path");

const structure = {
  "automation-engine": [
    "facebookBot.js",
    "sessionManager.js",
    "publisher.js"
  ],

  backend: {
    controllers: [
      "accountController.js",
      "postController.js"
    ],
    services: [
      "postService.js",
      "groupService.js"
    ],
    db: ["database.js"],
    "": ["server.js"]
  },

  frontend: {
    src: {
      components: [
        "Wizard.jsx",
        "GroupSelector.jsx",
        "PostEditor.jsx",
        "ProgressPanel.jsx"
      ],
      pages: ["Dashboard.jsx"],
      store: ["useStore.js"],
      "": ["App.jsx", "index.js"]
    }
  },

  profiles: [],
  storage: ["groups.json", "history.json"],
  scripts: ["importGroups.js"]
};

function createStructure(base, obj) {
  Object.entries(obj).forEach(([key, value]) => {
    const current = path.join(base, key);

    if (!fs.existsSync(current)) {
      fs.mkdirSync(current, { recursive: true });
      console.log("📁", current);
    }

    if (Array.isArray(value)) {
      value.forEach(file => {
        const filePath = path.join(current, file);
        fs.writeFileSync(filePath, `// ${file}\n`);
        console.log("📄", filePath);
      });
    } else {
      createStructure(current, value);
    }
  });
}

createStructure(process.cwd(), structure);

console.log("✅ Proyecto creado");

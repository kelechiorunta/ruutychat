import fs from "fs-extra";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const clientBuildDir = path.resolve(__dirname, "../../../client/build");
const targetDir = path.resolve(__dirname, "../src/react-app");

async function copyReactBuild() {
  try {
    if (!fs.existsSync(clientBuildDir)) {
      console.error("❌ React build directory not found:", clientBuildDir);
      process.exit(1);
    }

    await fs.ensureDir(targetDir);
    await fs.emptyDir(targetDir); // clean previous
    await fs.copy(clientBuildDir, targetDir);

    console.log("✅ React build copied successfully to:", targetDir);
  } catch (err) {
    console.error("❌ Error copying React build:", err);
    process.exit(1);
  }
}

copyReactBuild();

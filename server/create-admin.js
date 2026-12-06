const readline = require("readline");
const bcrypt = require("bcryptjs");
const db = require("./database");

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

function ask(question) {
  return new Promise((resolve) => {
    rl.question(question, resolve);
  });
}

async function createAdmin() {
  try {
    const existingAdmin = db.prepare(
      "SELECT id FROM admins LIMIT 1"
    ).get();

    if (existingAdmin) {
      console.log("An administrator account already exists.");
      return;
    }

    const username = (await ask("Choose admin username: ")).trim();
    const password = await ask("Choose admin password: ");
    const confirmation = await ask("Confirm admin password: ");

    if (!username || username.length < 3) {
      console.log("Username must contain at least 3 characters.");
      return;
    }

    if (password.length < 12) {
      console.log("Password must contain at least 12 characters.");
      return;
    }

    if (password !== confirmation) {
      console.log("Passwords do not match.");
      return;
    }

    const passwordHash = await bcrypt.hash(password, 12);

    db.prepare(`
      INSERT INTO admins (username, password_hash)
      VALUES (?, ?)
    `).run(username, passwordHash);

    console.log("Administrator account created successfully!");
  } catch (error) {
    console.error("Could not create administrator:", error.message);
  } finally {
    rl.close();
  }
}

createAdmin();

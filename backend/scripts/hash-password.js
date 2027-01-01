import { stdin, stdout, stderr, exit } from "node:process";
import { hashPassword } from "../src/passwords.js";

async function readStdin() {
  const chunks = [];
  for await (const chunk of stdin) {
    chunks.push(chunk);
  }
  return Buffer.concat(chunks).toString("utf8").replace(/\r?\n$/, "");
}

const password = stdin.isTTY
  ? await new Promise((resolve) => {
      stderr.write("Password: ");
      stdin.setRawMode?.(true);
      let value = "";
      stdin.on("data", (buf) => {
        const char = buf.toString("utf8");
        if (char === "\n" || char === "\r" || char === "\u0004") {
          stdin.setRawMode?.(false);
          stderr.write("\n");
          resolve(value);
          return;
        }
        if (char === "\u0003") {
          exit(1);
        }
        if (char === "\u007f") {
          value = value.slice(0, -1);
          return;
        }
        value += char;
      });
    })
  : await readStdin();

if (!password) {
  stderr.write("No password provided. Pass the password on stdin.\n");
  exit(1);
}

stdout.write(`${hashPassword(password)}\n`);

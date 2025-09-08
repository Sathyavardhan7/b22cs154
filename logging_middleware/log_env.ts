
// log.ts

import * as fs from "fs";
import * as path from "path";
import * as dotenv from "dotenv";
dotenv.config();

type Stack = "backend" | "frontend";
type Level = "debug" | "info" | "warn" | "error" | "fatal";
type Package =
  | "cache" | "controller" | "cron_job" | "db" | "domain" | "handler" | "repository" | "route"
  | "api" | "component" | "hook" | "page" | "state" | "style"
  | "auth" | "config" | "middleware" | "utils";

interface RegisterParams {
  email: string;
  name: string;
  mobileNo: string;
  githubUsername: string;
  rollNo: string;
  accessCode: string;
}

interface AuthParams {
  email: string;
  name: string;
  rollNo: string;
  accessCode: string;
  clientID: string;
  clientSecret: string;
}

interface LogParams {
  stack: Stack;
  level: Level;
  package: Package;
  message: string;
}

const BASE_URL = "http://20.244.56.144/evaluation-service";
const TOKEN_FILE = path.resolve(__dirname, "token.json");

let accessToken: string | null = null;

// ========= STEP 1: Register (Run once manually using: ts-node log.ts register) =========
async function register(): Promise<void> {
  const registerBody: RegisterParams = {
    email: process.env.EMAIL || "",
    name: process.env.NAME || "",
    mobileNo: process.env.MOBILE || "",
    githubUsername: process.env.GITHUB_USERNAME || "",
    rollNo: process.env.ROLLNO || "",
    accessCode: process.env.ACCESS_CODE || ""
  };

  const response = await fetch(`${BASE_URL}/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(registerBody)
  });

  const data = await response.json();
  if (!response.ok) throw new Error(JSON.stringify(data));

  console.log("✅ Registration complete. Save your clientID and clientSecret securely:");
  console.log(data);
}

// ========= STEP 2: Auth with Cached Token =========
function loadTokenFromFile(): string | null {
  try {
    const data = fs.readFileSync(TOKEN_FILE, "utf-8");
    const tokenData = JSON.parse(data);
    if (tokenData.expires_in > Date.now() / 1000) {
      return tokenData.access_token;
    }
  } catch (_) {}
  return null;
}

function saveTokenToFile(tokenData: any): void {
  fs.writeFileSync(TOKEN_FILE, JSON.stringify(tokenData, null, 2));
}

async function authenticate(): Promise<void> {
  const cachedToken = loadTokenFromFile();
  if (cachedToken) {
    accessToken = cachedToken;
    console.log("✅ Token loaded from cache.");
    return;
  }

  const authBody: AuthParams = {
    email: process.env.EMAIL || "",
    name: process.env.NAME || "",
    rollNo: process.env.ROLLNO || "",
    accessCode: process.env.ACCESS_CODE || "",
    clientID: process.env.CLIENT_ID || "",
    clientSecret: process.env.CLIENT_SECRET || ""
  };

  const response = await fetch(`${BASE_URL}/auth`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(authBody)
  });

  if (!response.ok) throw new Error("❌ Auth failed");

  const tokenData = await response.json();
  accessToken = tokenData.access_token;
  saveTokenToFile(tokenData);
  console.log("🔐 Authenticated. Token saved.");
}

// ========= STEP 3: Reusable Logger =========
export async function Log(stack: Stack, level: Level, pkg: Package, message: string): Promise<void> {
  if (!accessToken) throw new Error("❌ No auth token found. Did you forget to call authenticate()?");

  const body: LogParams = { stack, level, package: pkg, message };

  try {
    const response = await fetch(`${BASE_URL}/logs`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${accessToken}`
      },
      body: JSON.stringify(body)
    });

    if (!response.ok) {
      console.error("❌ Log failed:", response.statusText);
    } else {
      const data = await response.json();
      console.log("📄 Log successful:", data);
    }
  } catch (err) {
    console.error("❌ Log error:", err);
  }
}

// ========= CLI Entrypoint =========
const action = process.argv[2];

(async () => {
  if (action === "register") {
    await register();
  } else if (action === "logtest") {
    await authenticate();
    await Log("backend", "error", "handler", "Test log after auth and token cache");
  }
})();

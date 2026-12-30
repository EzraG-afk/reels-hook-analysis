import { existsSync } from "node:fs";
import { ensureConnected, fetchReels, openSession } from "./instagram.js";

if (existsSync(".env")) process.loadEnvFile(".env");

if (!process.env.COMPOSIO_API_KEY) {
  console.error(
    "COMPOSIO_API_KEY is missing. Add your Composio Platform project key to .env (see README.md).",
  );
  process.exit(1);
}

try {
  const session = await openSession(process.env.COMPOSIO_USER_ID || "local-dev");
  await ensureConnected(session, (url) => {
    console.log(`Connect Instagram by opening this link, then come back here:\n\n${url}\n`);
  });

  const { reels, postCount, logId } = await fetchReels(session);
  console.log(`Found ${reels.length} reel(s) in ${postCount} post(s). Composio log: ${logId}`);
  if (reels.length) console.table(reels, ["captionHook", "likes", "comments", "postedAt", "url"]);
} catch (error) {
  console.error(`Couldn't fetch reels: ${error.message}`);
  process.exitCode = 1;
}

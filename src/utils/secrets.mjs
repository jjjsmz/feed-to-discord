import { GetParameterCommand, SSMClient } from "@aws-sdk/client-ssm";
import { CACHE_DURATION } from "../constants.mjs";

const ssm = new SSMClient();
let botTokenCache = null;
let cacheExpiry = 0;

/**
 * Fetches the Discord bot token from SSM Parameter Store (SecureString).
 * Caches it for a defined duration to avoid frequent calls.
 * @returns {Promise<string>} - Discord bot token
 */
export async function getDiscordBotToken() {
  const now = Date.now();
  if (botTokenCache && now < cacheExpiry) {
    return botTokenCache;
  }

  const name = process.env.DISCORD_BOT_TOKEN_PARAM;
  if (!name) {
    throw new Error("DISCORD_BOT_TOKEN_PARAM environment variable is required");
  }

  try {
    const result = await ssm.send(
      new GetParameterCommand({ Name: name, WithDecryption: true }),
    );
    botTokenCache = result.Parameter.Value;
    cacheExpiry = now + CACHE_DURATION;
    return botTokenCache;
  } catch (error) {
    console.error("Error getting Discord bot token:", error);
    throw new Error("Failed to retrieve Discord credentials");
  }
}

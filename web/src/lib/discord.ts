import { DiscordSDK } from "@discord/embedded-app-sdk";

export const isDiscord = () => {
  if (typeof window === "undefined") return false;
  // Discord Activities provide a frame_id in the URL
  const urlParams = new URLSearchParams(window.location.search);
  return urlParams.has("frame_id");
};

let discordSdk: DiscordSDK | null = null;

const getDiscordSdk = () => {
  if (typeof window === "undefined") return null;
  if (discordSdk) return discordSdk;

  if (isDiscord() && process.env.NEXT_PUBLIC_DISCORD_CLIENT_ID) {
    discordSdk = new DiscordSDK(process.env.NEXT_PUBLIC_DISCORD_CLIENT_ID);
    return discordSdk;
  }

  return null;
};

export async function setupDiscord() {
  const sdk = getDiscordSdk();
  if (!sdk) return null;

  await sdk.ready();
  console.log("Discord SDK is ready");

  // Only authorize if we have a client ID
  if (process.env.NEXT_PUBLIC_DISCORD_CLIENT_ID) {
    const { code } = await sdk.commands.authorize({
      client_id: process.env.NEXT_PUBLIC_DISCORD_CLIENT_ID,
      response_type: "code",
      state: "",
      prompt: "none",
      scope: ["identify", "guilds"],
    });
    return code;
  }

  return null;
}

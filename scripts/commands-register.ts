// prints the payload by default, only --apply contacts discord

import { COMMANDS } from '../shared/slash-commands.ts';
import { readConfig } from '../src/deployment-config.ts';
import {
  DISCORD_API_BASE,
  UPSTREAM_TIMEOUT_MS,
  USER_AGENT,
} from '../src/providers/discord-rest.ts';

async function applyCommands(): Promise<number> {
  const result = readConfig(process.env);
  if (!result.ok) {
    console.error(`invalid settings: ${result.invalid.join(', ')}`);
    return 1;
  }
  const { applicationId, guildId, discordBotToken } = result.config;

  try {
    const url = `${DISCORD_API_BASE}/applications/${applicationId}/guilds/${guildId}/commands`;
    const response = await fetch(url, {
      method: 'PUT',
      headers: {
        Authorization: `Bot ${discordBotToken}`,
        'Content-Type': 'application/json',
        'User-Agent': USER_AGENT,
      },
      body: JSON.stringify(COMMANDS),
      signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
      redirect: 'error',
    });
    console.log(`status=${response.status} commands=${COMMANDS.length}`);
    return response.ok ? 0 : 1;
  } catch {
    console.error('request failed without a response from Discord');
    return 1;
  }
}

if (process.argv.includes('--apply')) {
  process.exitCode = await applyCommands();
} else {
  console.log(JSON.stringify(COMMANDS, null, 2));
  console.error('dry run: nothing was sent, pass --apply to register');
}

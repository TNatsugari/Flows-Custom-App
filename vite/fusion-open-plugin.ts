import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

import type { Plugin } from 'vite';

/** No leading slash — avoids `jp-demo//custom-apps` when joined after `/${project}/`. */
const FLOWS_SUBAPP_PATH = 'custom-apps';

export function resolveOpenUrlCommand(
  url: string,
  platform: NodeJS.Platform = process.platform,
): { command: string; args: readonly string[] } {
  switch (platform) {
    case 'darwin':
      return { command: 'open', args: [url] };
    case 'win32':
      // cmd.exe treats `&` in query strings as a command separator; rundll32 opens the full URL.
      return { command: 'rundll32', args: ['url.dll,FileProtocolHandler', url] };
    default:
      return { command: 'xdg-open', args: [url] };
  }
}

function openUrl(url: string): void {
  const { command, args } = resolveOpenUrlCommand(url);
  spawn(command, args, { stdio: 'ignore', detached: true, shell: false }).unref();
}

type AppJsonDeployment = {
  org?: string;
  project?: string;
  baseUrl?: string;
};

type AppJson = {
  externalId?: string;
  infra?: string;
  deployments?: AppJsonDeployment[];
};

export function fusionOpenPlugin(): Plugin {
  return {
    name: 'fusion-open',
    configureServer(server) {
      server.printUrls = () => {
        const address = server.httpServer?.address();
        const port = address && typeof address === 'object' ? address.port : 3001;
        const appJsonPath = path.join(process.cwd(), 'app.json');

        if (!fs.existsSync(appJsonPath)) {
          server.config.logger.warn('  ➜  No valid app.json found — cannot determine Fusion URL');
          return;
        }

        try {
          const appJson = JSON.parse(fs.readFileSync(appJsonPath, 'utf-8')) as AppJson;
          const deployment = appJson.deployments?.[0];
          const org = deployment?.org;
          const project = deployment?.project;
          const baseUrl = deployment?.baseUrl;
          const cluster = baseUrl?.split('//')[1];

          if (!org || !project || !baseUrl) {
            server.config.logger.warn('  ➜  No valid app.json found — cannot determine Fusion URL');
            return;
          }

          let fusionUrl: string;
          if (appJson.infra === 'appsApi') {
            if (!appJson.externalId) {
              server.config.logger.warn(
                '  ➜  app.json is missing externalId — cannot determine Fusion URL',
              );
              return;
            }
            fusionUrl = `https://${org}.fusion.cognite.com/${project}/${FLOWS_SUBAPP_PATH}/development/${appJson.externalId}/${port}?cluster=${cluster}&workspace=flows`;
          } else {
            fusionUrl = `https://${org}.fusion.cognite.com/${project}/streamlit-apps/dune/development/${port}?cluster=${cluster}&workspace=flows`;
          }

          server.config.logger.info(`  ➜  Fusion: ${fusionUrl}`);
          server.config.logger.info(
            `  ➜  Local:   https://localhost:${port}/ (open Fusion URL above — not localhost directly)`,
          );
          openUrl(fusionUrl);
        } catch (error) {
          const message = error instanceof Error ? error.message : String(error);
          server.config.logger.warn(`Failed to read app.json for Fusion URL: ${message}`);
        }
      };
    },
  };
}

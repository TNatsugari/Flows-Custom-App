/**
 * Discover jp-demo Facility view bindings for mw-planner (task T004).
 *
 * Usage (PowerShell):
 *   $env:CDF_ACCESS_TOKEN = "<bearer token from Fusion>"
 *   $env:CDF_PROJECT = "jp-demo"
 *   $env:CDF_BASE_URL = "https://api.cognitedata.com"
 *   npm run discover:cdf
 */
import { CogniteClient } from '@cognite/sdk';
import { writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const TEMPERATURE_HINTS = ['temperature', 'temp', 'weather', 'ambient'];
const FACILITY_HINTS = ['facility', 'site', 'plant'];

function isRecord(value) {
  return typeof value === 'object' && value !== null;
}

function scoreView(view) {
  const haystack = `${view.space} ${view.externalId} ${view.name ?? ''}`.toLowerCase();
  return FACILITY_HINTS.reduce((score, hint) => (haystack.includes(hint) ? score + 2 : score), 0);
}

function findTemperatureProperties(view) {
  const properties = view.properties ?? {};
  return Object.entries(properties).filter(([key, definition]) => {
    const keyMatch = TEMPERATURE_HINTS.some((hint) => key.toLowerCase().includes(hint));
    const typeName = isRecord(definition) ? String(definition.type?.type ?? definition.type ?? '') : '';
    const typeMatch = typeName.toLowerCase().includes('timeseries') || typeName.toLowerCase().includes('direct');
    return keyMatch || typeMatch;
  });
}

function readTemperatureExternalId(viewProps, propertyKey, linkType) {
  const value = viewProps[propertyKey];
  if (linkType === 'string' && typeof value === 'string' && value.length > 0) {
    return value;
  }
  if (
    linkType === 'directRelation' &&
    isRecord(value) &&
    typeof value.externalId === 'string' &&
    value.externalId.length > 0
  ) {
    return value.externalId;
  }
  return undefined;
}

function inferLinkType(propertyDefinition) {
  const typeName = isRecord(propertyDefinition)
    ? String(propertyDefinition.type?.type ?? propertyDefinition.type ?? '')
    : '';
  return typeName.toLowerCase().includes('direct') ? 'directRelation' : 'string';
}

async function listAllViews(client) {
  const views = [];
  for await (const page of client.views.list({ limit: 1000 })) {
    views.push(...page);
  }
  return views;
}

async function listFacilityInstances(client, view) {
  const response = await client.instances.list({
    instanceType: 'node',
    sources: [
      {
        source: {
          type: 'view',
          space: view.space,
          externalId: view.externalId,
          version: view.version,
        },
      },
    ],
    limit: 1000,
  });
  return response.items;
}

function formatBindingsSnippet(view, temperatureProperty, linkType, facilities) {
  const demoFacilities = facilities
    .map((item) => {
      const viewProps = item.properties?.[`${view.space}/${view.externalId}`] ?? {};
      const temperatureTimeSeriesExternalId = readTemperatureExternalId(
        viewProps,
        temperatureProperty,
        linkType,
      );
      if (!temperatureTimeSeriesExternalId) {
        return null;
      }
      const name =
        typeof viewProps.name === 'string' && viewProps.name.length > 0
          ? viewProps.name
          : item.externalId;
      return {
        externalId: item.externalId,
        name,
        temperatureTimeSeriesExternalId,
      };
    })
    .filter(Boolean);

  return `export const cdfBindings = {
  facilityView: {
    space: '${view.space}',
    externalId: '${view.externalId}',
    version: '${view.version}',
    temperatureTimeSeriesProperty: '${temperatureProperty}',
    temperatureTimeSeriesLinkType: '${linkType}',
  },
  defaultTimeZone: 'Asia/Tokyo',
  minimumHistoryYears: 3,
  demoFacilities: ${JSON.stringify(demoFacilities, null, 4).replaceAll('\n', '\n  ')},
} as const;`;
}

async function main() {
  const token = process.env.CDF_ACCESS_TOKEN ?? process.env.CDF_TOKEN;
  const project = process.env.CDF_PROJECT ?? 'jp-demo';
  const baseUrl = process.env.CDF_BASE_URL ?? 'https://api.cognitedata.com';

  if (!token) {
    console.error(
      'Missing CDF_ACCESS_TOKEN. Copy a bearer token from Fusion (Network tab) while logged into jp-demo.',
    );
    process.exit(1);
  }

  const client = new CogniteClient({
    appId: 'mw-planner-discover',
    project,
    baseUrl,
    oidcTokenProvider: async () => token,
  });

  const views = await listAllViews(client);
  const ranked = [...views].sort((a, b) => scoreView(b) - scoreView(a));
  const candidates = ranked.filter((view) => scoreView(view) > 0).slice(0, 10);

  if (candidates.length === 0) {
    console.error('No Facility-like views found. Inspect views manually in Fusion Data models.');
    process.exit(1);
  }

  console.log('Top Facility view candidates:');
  for (const view of candidates) {
    const temperatureProps = findTemperatureProperties(view);
    console.log(
      `- ${view.space}/${view.externalId}@${view.version} (${view.name ?? 'unnamed'}) temp props: ${
        temperatureProps.map(([key]) => key).join(', ') || 'none'
      }`,
    );
  }

  const selected = candidates[0];
  const temperatureProps = findTemperatureProperties(selected);
  const temperatureProperty = temperatureProps[0]?.[0] ?? 'temperature';
  const linkType = temperatureProps[0] ? inferLinkType(temperatureProps[0][1]) : 'directRelation';

  const instances = await listFacilityInstances(client, selected);
  console.log(`\nFound ${instances.length} Facility instances for ${selected.space}/${selected.externalId}`);

  const snippet = formatBindingsSnippet(selected, temperatureProperty, linkType, instances);
  console.log('\nSuggested cdfBindings snippet:\n');
  console.log(snippet);

  const outputPath = resolve(dirname(fileURLToPath(import.meta.url)), 'discover-cdf-bindings.output.ts');
  writeFileSync(outputPath, `${snippet}\n`, 'utf8');
  console.log(`\nWrote ${outputPath}`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});

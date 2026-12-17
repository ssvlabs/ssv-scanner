#!/usr/bin/env node
// Picks the npm dist-tag for a version, so a publish can never move `latest` by accident.
// Usage: node scripts/dist-tag.mjs <version> [current latest version]
import { pathToFileURL } from 'node:url';

const VERSION = /^(\d+)\.(\d+)\.(\d+)(?:-([0-9A-Za-z.-]+))?$/;
const TAG_NAME = /^[a-z][a-z0-9-]*$/;

const parse = (version) => {
  const match = VERSION.exec(version);
  if (!match)
    throw new Error(`"${version}" is not a version this script understands`);
  return {
    major: Number(match[1]),
    minor: Number(match[2]),
    patch: Number(match[3]),
    prerelease: match[4],
  };
};

const isNewer = (a, b) => {
  for (const part of ['major', 'minor', 'patch']) {
    if (a[part] !== b[part]) return a[part] > b[part];
  }
  return false;
};

/**
 * - a pre-release goes to the tag named by its first identifier: 2.0.0-hoodi.1 -> hoodi
 * - a stable version newer than `latest` becomes `latest`
 * - a stable version older than `latest` goes to a maintenance tag: release-1.x
 */
export const distTag = (version, currentLatest) => {
  const next = parse(version);

  if (next.prerelease) {
    const tag = next.prerelease.split('.')[0].toLowerCase();
    if (!TAG_NAME.test(tag) || tag === 'latest') {
      throw new Error(
        `pre-release "${version}" must start with a name, like 2.0.0-hoodi.0`,
      );
    }
    return tag;
  }

  if (!currentLatest) return 'latest';
  const latest = parse(currentLatest);
  if (latest.prerelease)
    throw new Error(
      `latest points at pre-release ${currentLatest}; fix the tag by hand first`,
    );
  if (isNewer(next, latest)) return 'latest';
  if (
    next.major === latest.major &&
    next.minor === latest.minor &&
    next.patch === latest.patch
  ) {
    throw new Error(`${version} is already latest`);
  }
  return next.major === latest.major
    ? `release-${next.major}.${next.minor}.x`
    : `release-${next.major}.x`;
};

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  const [version, currentLatest] = process.argv.slice(2);
  if (!version) {
    console.error(
      'Usage: node scripts/dist-tag.mjs <version> [current latest version]',
    );
    process.exit(2);
  }
  try {
    console.log(distTag(version, currentLatest));
  } catch (error) {
    console.error(error.message);
    process.exit(1);
  }
}

export type ReleaseAsset = {
  name?: unknown;
  browser_download_url?: unknown;
};

export type ApkReleaseAsset = {
  name: string;
  browser_download_url: string;
};

const GITHUB_REPOSITORY_PATTERN = /^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/;
const UPSTREAM_VEGA_REPOSITORY = 'vega-org/vega-app';

export function getNinewolfReleaseApiUrl(
  repository: string | undefined | null,
): string | null {
  const normalizedRepository = repository?.trim();
  if (
    !normalizedRepository ||
    !GITHUB_REPOSITORY_PATTERN.test(normalizedRepository) ||
    normalizedRepository.toLowerCase() === UPSTREAM_VEGA_REPOSITORY
  ) {
    return null;
  }

  return `https://api.github.com/repos/${normalizedRepository}/releases/latest`;
}

function isReleaseDownloadUrl(url: string, repository: string): boolean {
  try {
    const parsed = new URL(url);
    return (
      parsed.protocol === 'https:' &&
      parsed.hostname === 'github.com' &&
      parsed.pathname.startsWith(`/${repository}/releases/download/`)
    );
  } catch {
    return false;
  }
}

export function selectNinewolfApkAsset(
  assets: unknown,
  repository: string,
  isTV: boolean,
): ApkReleaseAsset | null {
  if (!Array.isArray(assets)) return null;

  const apkAssets = assets.filter((asset): asset is ReleaseAsset => {
    if (!asset || typeof asset !== 'object') return false;
    const name = asset.name;
    const url = asset.browser_download_url;
    return (
      typeof name === 'string' &&
      /^[A-Za-z0-9._-]+\.apk$/i.test(name) &&
      typeof url === 'string' &&
      isReleaseDownloadUrl(url, repository)
    );
  });
  const keyword = isTV ? 'tv' : 'mobile';
  const selected =
    apkAssets.find(asset =>
      (asset.name as string).toLowerCase().includes(keyword),
    ) ||
    apkAssets.find(asset =>
      (asset.name as string).toLowerCase().includes('universal'),
    );

  return selected
    ? {
        name: selected.name as string,
        browser_download_url: selected.browser_download_url as string,
      }
    : null;
}

export function isNewerVersion(
  localVersion: string,
  releaseTag: string,
): boolean {
  const parse = (version: string) =>
    version
      .trim()
      .replace(/^v/i, '')
      .split('.')
      .map(part => Number.parseInt(part, 10));
  const local = parse(localVersion);
  const remote = parse(releaseTag);
  if (
    local.length < 3 ||
    remote.length < 3 ||
    [...local, ...remote].some(part => !Number.isFinite(part))
  ) {
    return false;
  }

  for (let index = 0; index < 3; index += 1) {
    if (remote[index] > local[index]) return true;
    if (remote[index] < local[index]) return false;
  }
  return false;
}

const repo = 'bangnokia/blademail';
const releases = `https://github.com/${repo}/releases`;

interface PublicRelease {
  tag_name: string;
  draft: boolean;
  prerelease: boolean;
  assets: { name: string; size: number }[];
}

// Never direct customers to a draft, a 1.x updater archive, or a broken URL.
export function downloads(release?: PublicRelease) {
  const fallback = { version: '', page: `${releases}/latest`, platforms: null };
  if (!release || release.draft || release.prerelease || !/^v\d+\.\d+\.\d+$/.test(release.tag_name)) return fallback;
  const version = release.tag_name.slice(1);
  if (parseInt(version, 10) < 2) return fallback;
  const files = {
    macos: `blademail-${version}.dmg`,
    win64: `blademail-setup-${version}-amd64.exe`,
    linux: `blademail-${version}-linux-amd64.tar.gz`,
    debian: `blademail_${version}_amd64.deb`,
    rpm: `blademail-${version}-1.x86_64.rpm`,
  };
  const assets = new Set(release.assets.filter(asset => asset.size > 0).map(asset => asset.name));
  if (![...Object.values(files), 'SHA256SUMS', 'install.sh'].every(name => assets.has(name))) return fallback;
  const base = `${releases}/download/${release.tag_name}`;
  return {
    version,
    page: `${releases}/tag/${release.tag_name}`,
    platforms: {
      macos: `${base}/${files.macos}`, win64: `${base}/${files.win64}`,
      linux: `${base}/${files.linux}`, debian: `${base}/${files.debian}`, rpm: `${base}/${files.rpm}`,
    },
  };
}

export async function latestRelease() {
  try {
    const response = await fetch(`https://api.github.com/repos/${repo}/releases/latest`, {
      headers: { 'User-Agent': 'BladeMail-Website', Accept: 'application/vnd.github+json' },
      cf: { cacheEverything: true, cacheTtl: 600 },
      signal: AbortSignal.timeout(4000),
    });
    if (response.ok) return downloads(await response.json() as PublicRelease);
  } catch { /* Keep the official release page reachable when GitHub API is unavailable. */ }
  return downloads();
}

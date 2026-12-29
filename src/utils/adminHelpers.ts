import type { MenuDataset } from '../types/menu';

/**
 * Resizes and compresses an uploaded image file into a clean JPEG data URL
 * so it stores reliably in localStorage or menuData.json.
 */
export function compressImageFile(file: File, maxDimension = 900, quality = 0.82): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read file'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image file'));
      img.onload = () => {
        let { width, height } = img;
        if (width > maxDimension || height > maxDimension) {
          if (width > height) {
            height = Math.round((height * maxDimension) / width);
            width = maxDimension;
          } else {
            width = Math.round((width * maxDimension) / height);
            height = maxDimension;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas not supported'));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

/**
 * Triggers a browser download of src/data/menuData.json.
 */
export function downloadMenuJson(dataset: MenuDataset) {
  const blob = new Blob([JSON.stringify(dataset, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'menuData.json';
  a.click();
  URL.revokeObjectURL(url);
}

/**
 * Publishes updated src/data/menuData.json directly to GitHub so GitHub Actions
 * automatically rebuilds and updates the live GitHub Pages site.
 */
export async function publishMenuToGitHub(
  dataset: MenuDataset,
  config: { owner: string; repo: string; branch: string; token: string }
): Promise<{ commitUrl?: string }> {
  const path = 'src/data/menuData.json';
  const apiUrl = `https://api.github.com/repos/${config.owner}/${config.repo}/contents/${path}`;
  const headers = {
    Authorization: `Bearer ${config.token}`,
    Accept: 'application/vnd.github+json',
    'Content-Type': 'application/json',
  };

  // 1. Get existing file SHA
  const getRes = await fetch(`${apiUrl}?ref=${encodeURIComponent(config.branch)}`, { headers });
  if (!getRes.ok) {
    const errText = await getRes.text();
    throw new Error(`Could not read repository file (${getRes.status}): ${errText}`);
  }
  const existing = (await getRes.json()) as { sha: string };

  // 2. Base64-encode UTF-8 JSON safely
  const jsonString = JSON.stringify(dataset, null, 2);
  const bytes = new TextEncoder().encode(jsonString);
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  const contentBase64 = btoa(binary);

  // 3. Commit updated file
  const putRes = await fetch(apiUrl, {
    method: 'PUT',
    headers,
    body: JSON.stringify({
      message: 'Update menu via Dunk N Dip Admin Portal',
      content: contentBase64,
      sha: existing.sha,
      branch: config.branch,
    }),
  });

  if (!putRes.ok) {
    const errText = await putRes.text();
    throw new Error(`Publish failed (${putRes.status}): ${errText}`);
  }

  const result = (await putRes.json()) as { commit?: { html_url?: string } };
  return { commitUrl: result.commit?.html_url };
}

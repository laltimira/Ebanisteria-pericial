/**
 * Client-side high-fidelity image compression and normalization.
 * Downscales giant multi-megabyte camera photos (e.g. 4000x3000px 10MB)
 * to optimal peritaje resolution (max 1600px, JPEG ~350KB).
 * Prevents HTTP payload crashes, 413 errors, and timeouts.
 */

export async function optimizeImageForAnalysis(file: File): Promise<{
  dataUrl: string;
  mimeType: string;
  width: number;
  height: number;
  sizeBytes: number;
}> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onerror = () => reject(new Error('No s\'ha pogut llegir el fitxer d\'imatge.'));

    reader.onload = (event) => {
      const srcDataUrl = event.target?.result as string;
      const img = new Image();

      img.onerror = () => reject(new Error('Format d\'imatge no suportat o fitxer danyat.'));

      img.onload = () => {
        const MAX_DIM = 1600;
        let width = img.naturalWidth || img.width;
        let height = img.naturalHeight || img.height;

        if (width > MAX_DIM || height > MAX_DIM) {
          if (width > height) {
            height = Math.round((height * MAX_DIM) / width);
            width = MAX_DIM;
          } else {
            width = Math.round((width * MAX_DIM) / height);
            height = MAX_DIM;
          }
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext('2d');
        if (!ctx) {
          // Fallback to original
          resolve({
            dataUrl: srcDataUrl,
            mimeType: file.type || 'image/jpeg',
            width,
            height,
            sizeBytes: file.size
          });
          return;
        }

        // Draw image smoothed
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(img, 0, 0, width, height);

        // Export as standardized JPEG at 0.85 quality
        const optimizedDataUrl = canvas.toDataURL('image/jpeg', 0.85);

        resolve({
          dataUrl: optimizedDataUrl,
          mimeType: 'image/jpeg',
          width,
          height,
          sizeBytes: Math.round((optimizedDataUrl.length * 3) / 4)
        });
      };

      img.src = srcDataUrl;
    };

    reader.readAsDataURL(file);
  });
}

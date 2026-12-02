export interface LeafImageStats {
  isPlantImage: boolean;
  plantCoveragePct: number;
  greenFramePct: number;
  yellowFramePct?: number;
  nonPlantChromaPct: number;
  flatPixelRatio: number;
  healthyGreenPct: number;
  chlorosisYellowPct: number;
  brownNecrosisPct: number;
  darkWaterSoakedPct: number;
  powderyWhitePct: number;
  spotEdgeDensity: number;
  // Backwards-compatible fields
  brownRatio: number;
  yellowRatio: number;
  darkRatio: number;
  greenRatio: number;
  grayWhiteRatio: number;
}

function rgbToHsv(r: number, g: number, b: number): [number, number, number] {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const d = max - min;

  let h = 0;
  if (d !== 0) {
    if (max === rn) h = ((gn - bn) / d) % 6;
    else if (max === gn) h = (bn - rn) / d + 2;
    else h = (rn - gn) / d + 4;
    h *= 60;
    if (h < 0) h += 360;
  }
  const s = max === 0 ? 0 : d / max;
  const v = max;
  return [h, s, v];
}

export function extractLeafImageStats(dataUrl: string): Promise<LeafImageStats> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      const size = 160;
      const canvas = document.createElement("canvas");
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        resolve({
          isPlantImage: true,
          plantCoveragePct: 50,
          greenFramePct: 30,
          nonPlantChromaPct: 0,
          flatPixelRatio: 0.2,
          healthyGreenPct: 60,
          chlorosisYellowPct: 12,
          brownNecrosisPct: 14,
          darkWaterSoakedPct: 8,
          powderyWhitePct: 6,
          spotEdgeDensity: 0.12,
          brownRatio: 0.14,
          yellowRatio: 0.12,
          darkRatio: 0.08,
          greenRatio: 0.6,
          grayWhiteRatio: 0.06,
        });
        return;
      }

      ctx.drawImage(img, 0, 0, size, size);
      const { data } = ctx.getImageData(0, 0, size, size);

      // 0=bg, 1=green leaf, 2=yellow leaf, 3=candidate brown, 4=candidate dark, 5=candidate white/gray
      const rawLabels = new Uint8Array(size * size);
      const confirmed = new Uint8Array(size * size);

      let greenCount = 0;
      let yellowCount = 0;
      let nonPlantChromaCount = 0;
      let flatPairs = 0;
      let pairChecks = 0;

      for (let y = 0; y < size; y++) {
        for (let x = 0; x < size; x++) {
          const p = y * size + x;
          const idx = p * 4;
          const r = data[idx];
          const g = data[idx + 1];
          const b = data[idx + 2];
          const [h, s, v] = rgbToHsv(r, g, b);

          if (x < size - 1 && y < size - 1) {
            const idxR = (p + 1) * 4;
            const idxD = (p + size) * 4;
            const diffR = Math.abs(r - data[idxR]) + Math.abs(g - data[idxR + 1]) + Math.abs(b - data[idxR + 2]);
            const diffD = Math.abs(r - data[idxD]) + Math.abs(g - data[idxD + 1]) + Math.abs(b - data[idxD + 2]);
            pairChecks++;
            if (diffR <= 3 && diffD <= 3) {
              flatPairs++;
            }
          }

          // Skip bright uniform paper/sky/studio background
          if (s < 0.14 && v > 0.78) {
            continue;
          }
          // Track obvious non-plant colors (blue, cyan, purple, magenta, neon pink/red)
          if (h >= 175 && h <= 345 && s >= 0.2 && v >= 0.18) {
            nonPlantChromaCount++;
            continue;
          }

          if (h >= 48 && h <= 168 && s >= 0.12 && v >= 0.13) {
            rawLabels[p] = 1;
            confirmed[p] = 1;
            greenCount++;
          } else if (h >= 34 && h < 48 && s >= 0.18 && v >= 0.24) {
            rawLabels[p] = 2;
            confirmed[p] = 2;
            yellowCount++;
          } else if (v < 0.23 && r < 75 && g < 70 && b < 68) {
            rawLabels[p] = 4;
          } else if (h >= 8 && h < 34 && s >= 0.2 && v >= 0.16 && v <= 0.78) {
            rawLabels[p] = 3;
          } else if (s < 0.16 && v >= 0.48 && v <= 0.78) {
            rawLabels[p] = 5;
          }
        }
      }

      const totalPixels = size * size;
      const greenFramePct = Number(((greenCount / totalPixels) * 100).toFixed(1));
      const yellowFramePct = Number(((yellowCount / totalPixels) * 100).toFixed(1));
      const nonPlantChromaPct = Number(((nonPlantChromaCount / totalPixels) * 100).toFixed(1));
      const flatPixelRatio = Number((flatPairs / Math.max(1, pairChecks)).toFixed(4));

      let brownCount = 0;
      let darkCount = 0;
      let whitePatchCount = 0;

      // Require real chlorophyll green (or substantial green+yellow foliage) before associating lesion pixels
      const hasGreenAnchor =
        greenFramePct >= 2.0 || (greenFramePct >= 1.0 && greenFramePct + yellowFramePct >= 10.0);
      if (hasGreenAnchor) {
        for (let y = 0; y < size; y++) {
          for (let x = 0; x < size; x++) {
            const p = y * size + x;
            const kind = rawLabels[p];
            if (kind < 3) continue;

            let dirsWithFoliage = 0;
            let touchesImmediate = false;

            const checkDir = (dx: number, dy: number) => {
              const maxStep = 16;
              for (let step = 1; step <= maxStep; step++) {
                const nx = x + dx * step;
                const ny = y + dy * step;
                if (nx < 0 || nx >= size || ny < 0 || ny >= size) break;
                const nl = rawLabels[ny * size + nx];
                if (nl === 1 || nl === 2) {
                  if (step <= 2) touchesImmediate = true;
                  return true;
                }
              }
              return false;
            };

            if (checkDir(1, 0)) dirsWithFoliage++;
            if (checkDir(-1, 0)) dirsWithFoliage++;
            if (checkDir(0, 1)) dirsWithFoliage++;
            if (checkDir(0, -1)) dirsWithFoliage++;

            const onLeaf =
              kind === 5
                ? dirsWithFoliage >= 2 || (touchesImmediate && dirsWithFoliage >= 1)
                : dirsWithFoliage >= 2 || touchesImmediate;

            if (onLeaf) {
              confirmed[p] = kind;
              if (kind === 3) brownCount++;
              else if (kind === 4) darkCount++;
              else if (kind === 5) whitePatchCount++;
            }
          }
        }
      } else {
        // Without chlorophyll green, yellow/brown regions are non-plant (wall/skin/wood/food/object)
        yellowCount = 0;
      }

      const leafPixels = greenCount + yellowCount + brownCount + darkCount + whitePatchCount;

      // Measure spatial transition density between healthy green and lesion pixels (2..5)
      let transitions = 0;
      if (hasGreenAnchor) {
        for (let y = 1; y < size - 1; y++) {
          for (let x = 1; x < size - 1; x++) {
            const p = y * size + x;
            if (confirmed[p] === 1) {
              if (confirmed[p + 1] >= 2 || confirmed[p + size] >= 2) {
                transitions++;
              }
            }
          }
        }
      }

      const denom = Math.max(1, leafPixels);
      const plantCoveragePct = Number(((leafPixels / totalPixels) * 100).toFixed(1));
      const healthyGreenPct = Number(((greenCount / denom) * 100).toFixed(1));
      const chlorosisYellowPct = Number(((yellowCount / denom) * 100).toFixed(1));
      const brownNecrosisPct = Number(((brownCount / denom) * 100).toFixed(1));
      const darkWaterSoakedPct = Number(((darkCount / denom) * 100).toFixed(1));
      const powderyWhitePct = Number(((whitePatchCount / denom) * 100).toFixed(1));
      const spotEdgeDensity = Number((transitions / denom).toFixed(4));

      const isFlatNonPlant = flatPixelRatio > 0.9 && greenFramePct < 35.0;
      const isPlantImage =
        hasGreenAnchor &&
        plantCoveragePct >= 8.0 &&
        nonPlantChromaPct < 45.0 &&
        !isFlatNonPlant;

      resolve({
        isPlantImage,
        plantCoveragePct,
        greenFramePct,
        yellowFramePct,
        nonPlantChromaPct,
        flatPixelRatio,
        healthyGreenPct,
        chlorosisYellowPct,
        brownNecrosisPct,
        darkWaterSoakedPct,
        powderyWhitePct,
        spotEdgeDensity,
        brownRatio: Number((brownCount / denom).toFixed(4)),
        yellowRatio: Number((yellowCount / denom).toFixed(4)),
        darkRatio: Number((darkCount / denom).toFixed(4)),
        greenRatio: Number((greenCount / denom).toFixed(4)),
        grayWhiteRatio: Number((whitePatchCount / denom).toFixed(4)),
      });
    };

    img.onerror = () => {
      resolve({
        isPlantImage: false,
        plantCoveragePct: 0,
        greenFramePct: 0,
        yellowFramePct: 0,
        nonPlantChromaPct: 0,
        flatPixelRatio: 0,
        healthyGreenPct: 0,
        chlorosisYellowPct: 0,
        brownNecrosisPct: 0,
        darkWaterSoakedPct: 0,
        powderyWhitePct: 0,
        spotEdgeDensity: 0,
        brownRatio: 0,
        yellowRatio: 0,
        darkRatio: 0,
        greenRatio: 0,
        grayWhiteRatio: 0,
      });
    };

    img.src = dataUrl;
  });
}

export function compressDataUrlForVision(
  dataUrl: string,
  maxDim = 640
): Promise<{ mimeType: string; base64: string } | null> {
  return new Promise((resolve) => {
    if (!dataUrl || !dataUrl.startsWith("data:image")) {
      resolve(null);
      return;
    }
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      const w = img.naturalWidth || img.width || maxDim;
      const h = img.naturalHeight || img.height || maxDim;
      const scale = Math.min(1, maxDim / Math.max(w, h));
      const outW = Math.max(1, Math.round(w * scale));
      const outH = Math.max(1, Math.round(h * scale));
      const canvas = document.createElement("canvas");
      canvas.width = outW;
      canvas.height = outH;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        resolve(null);
        return;
      }
      ctx.drawImage(img, 0, 0, outW, outH);
      const jpegUrl = canvas.toDataURL("image/jpeg", 0.84);
      const commaIdx = jpegUrl.indexOf(",");
      if (commaIdx === -1) {
        resolve(null);
        return;
      }
      resolve({
        mimeType: "image/jpeg",
        base64: jpegUrl.slice(commaIdx + 1),
      });
    };
    img.onerror = () => resolve(null);
    img.src = dataUrl;
  });
}

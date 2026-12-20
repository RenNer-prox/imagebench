# ImageBench

**Live app:** https://renner-prox.github.io/imagebench/

A fast, private image workshop that runs entirely in your browser. Resize, compress, and convert images without uploading them anywhere.

## Features

- Batch image selection with drag and drop or clipboard paste (up to 100 images, 40 MB each, 500 MB total input and 500 MB total output)
- Export to WebP, JPEG, or PNG
- Quality control for lossy formats
- One-click avatar, square, HD, QHD, portrait, story, and 4K fit-within presets
- Custom maximum dimensions with optional aspect-ratio preservation
- Per-image original/result preview toggle, size-savings report, status, and download
- One-click ZIP export for the processed batch with duplicate-safe filenames
- Dark and light themes
- Installable PWA with offline shell caching
- Responsive layout and keyboard-accessible upload area
- No account, uploads, or image-processing backend

## Install on a device

- **iPhone/iPad:** Open the live site in Safari, tap Share, then choose **Add to Home Screen**.
- **Android/desktop:** Open the live site in a supported browser and use its **Install app** option when offered.

The offline shell is cached after the first successful online visit. Image processing itself stays on-device.

## Run locally

Open `index.html` in a modern browser, or serve this directory with any static web server. Offline support and installation require HTTPS (GitHub Pages provides this) or localhost. Tests require Node.js 20+:

```sh
npm test
```

## Batch ZIP behavior

The batch ZIP packages the exported image files without recompressing them. JPEG and WebP are already compressed formats, so this avoids wasting time and never changes their image quality a second time.

## Privacy

Images are decoded and processed with browser APIs on your device. No image data is transmitted; only the static app files are served by GitHub Pages. The app makes no third-party network requests. Theme preference is stored locally in browser storage. Animated GIFs are kept unchanged when the preserve-animation option is enabled, regardless of the selected output format; turning it off lets browser canvas conversion export a still frame. Browser support determines which input formats can be decoded.

## Limitations

- Animated GIF preservation is intentionally conservative; conversion through canvas is a still-frame operation.
- SVG, AVIF, BMP, and other input formats depend on browser decoder support.
- EXIF metadata is not copied into canvas exports.
- Output is capped at 50 megapixels and 12,000 pixels per side to protect browser memory.
- Very large source images may still be limited by available device memory.

MIT License.

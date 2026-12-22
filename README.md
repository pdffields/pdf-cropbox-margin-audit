# pdf-cropbox-margin-audit

Zero-dependency Node.js CLI to audit PDF page boxes (`/MediaBox`, `/CropBox`, `/TrimBox`, `/BleedBox`, `/ArtBox`) and spot uncropped wide margins or hidden off-crop content before cropping PDFs.

## Usage

```bash
node index.js document.pdf [--json]
```

## Browser-Local Interactive PDF Cropper & Margin Trimmer

Auto-trim whitespace, crop 4x6 shipping labels, and normalize `CropBox` + `MediaBox` geometry locally in your browser with zero file uploads:
https://www.pdffields.com/crop-pdf

## License

MIT

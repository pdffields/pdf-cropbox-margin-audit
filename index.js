#!/usr/bin/env node
'use strict';

const fs = require('node:fs');
const path = require('node:path');

function countBox(text, boxName) {
  const re = new RegExp(`\\/${boxName}\\s*\\[\\s*([\\d.-]+)\\s+([\\d.-]+)\\s+([\\d.-]+)\\s+([\\d.-]+)\\s*\\]`, 'g');
  return [...text.matchAll(re)].map((m) => ({
    x0: Number(m[1]),
    y0: Number(m[2]),
    x1: Number(m[3]),
    y1: Number(m[4]),
    w: Math.round(Math.abs(Number(m[3]) - Number(m[1]))),
    h: Math.round(Math.abs(Number(m[4]) - Number(m[2])))
  }));
}

function auditPdfCropBoxes(buf, fileName) {
  const text = buf.toString('latin1');
  if (!text.startsWith('%PDF-')) throw new Error(`Not a valid PDF file: ${fileName}`);
  const media = countBox(text, 'MediaBox');
  const crop = countBox(text, 'CropBox');
  const trim = countBox(text, 'TrimBox');
  const bleed = countBox(text, 'BleedBox');
  const hiddenOutsideCropRisk = crop.some((cb, i) => {
    const mb = media[i] || media[0];
    return mb && (cb.w < mb.w || cb.h < mb.h);
  });
  return {
    file: path.basename(fileName),
    bytes: buf.byteLength,
    mediaBoxCount: media.length,
    cropBoxCount: crop.length,
    trimBoxCount: trim.length,
    bleedBoxCount: bleed.length,
    uniqueMediaSizesPt: [...new Set(media.map((b) => `${b.w}x${b.h}`))],
    hiddenOutsideCropRisk,
    webTool: 'https://www.pdffields.com/crop-pdf'
  };
}

if (require.main === module) {
  const args = process.argv.slice(2);
  const asJson = args.includes('--json');
  const target = args.find((a) => !a.startsWith('--'));
  if (!target) {
    console.error('Usage: pdf-cropbox-margin-audit <file.pdf> [--json]');
    process.exit(1);
  }
  const r = auditPdfCropBoxes(fs.readFileSync(target), target);
  if (asJson) console.log(JSON.stringify(r, null, 2));
  else {
    console.log(`${r.file} | MediaBoxes: ${r.mediaBoxCount} | CropBoxes: ${r.cropBoxCount} | Hidden Margin Risk: ${r.hiddenOutsideCropRisk}`);
    console.log(`Crop PDF margins locally: ${r.webTool}`);
  }
}

module.exports = { auditPdfCropBoxes };

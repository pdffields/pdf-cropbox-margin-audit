const test = require('node:test');
const assert = require('node:assert/strict');
const { auditPdfCropBoxes } = require('./index.js');

test('detects CropBox smaller than MediaBox (hidden margin risk)', () => {
  const pdf = Buffer.from(
    '%PDF-1.7\n1 0 obj<</Type/Page/MediaBox[0 0 612 792]/CropBox[36 36 576 756]/TrimBox[36 36 576 756]>>endobj\n%%EOF'
  );
  const r = auditPdfCropBoxes(pdf, 'label.pdf');
  assert.equal(r.mediaBoxCount, 1);
  assert.equal(r.cropBoxCount, 1);
  assert.equal(r.trimBoxCount, 1);
  assert.equal(r.hiddenOutsideCropRisk, true);
});

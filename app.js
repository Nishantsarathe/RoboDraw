// RoboDraw text mode: a compact single-line vector font for pen-plotter writing.
// Each glyph is made from connected pen strokes in a 10 x 14 coordinate grid.
const FONT = {
  A:[[[0,14],[5,0],[10,14]],[[2,9],[8,9]]], B:[[[0,14],[0,0],[5.8,0],[9,2],[9,4.5],[6,7],[0,7]],[[6,7],[9,9],[9,12],[5.8,14],[0,14]]],
  C:[[[10,2],[8,0],[3,0],[0,3],[0,11],[3,14],[8,14],[10,12]]], D:[[[0,14],[0,0],[5,0],[8.5,3],[10,7],[8.5,11],[5,14],[0,14]]],
  E:[[[10,0],[0,0],[0,14],[10,14]],[[0,7],[8,7]]], F:[[[0,14],[0,0],[10,0]],[[0,7],[8,7]]], G:[[[10,2],[8,0],[3,0],[0,3],[0,11],[3,14],[8,14],[10,12],[10,8],[6,8]]],
  H:[[[0,0],[0,14]],[[10,0],[10,14]],[[0,7],[10,7]]], I:[[[1,0],[9,0]],[[5,0],[5,14]],[[1,14],[9,14]]], J:[[[2,0],[10,0],[10,10],[8,14],[3,14],[0,11]]],
  K:[[[0,0],[0,14]],[[10,0],[0,7],[10,14]]], L:[[[0,0],[0,14],[10,14]]], M:[[[0,14],[0,0],[5,7],[10,0],[10,14]]], N:[[[0,14],[0,0],[10,14],[10,0]]],
  O:[[[5,0],[8,1],[10,4],[10,10],[8,13],[5,14],[2,13],[0,10],[0,4],[2,1],[5,0]]], P:[[[0,14],[0,0],[6,0],[10,3],[10,5],[6,8],[0,8]]],
  Q:[[[5,0],[8,1],[10,4],[10,10],[8,13],[5,14],[2,13],[0,10],[0,4],[2,1],[5,0]],[[6,10],[11,15]]], R:[[[0,14],[0,0],[6,0],[10,3],[10,5],[6,8],[0,8]],[[5,8],[10,14]]],
  S:[[[10,1],[7,0],[3,0],[0,3],[1,6],[8,8],[10,11],[7,14],[3,14],[0,13]]], T:[[[0,0],[10,0]],[[5,0],[5,14]]],
  U:[[[0,0],[0,10],[2,13],[5,14],[8,13],[10,10],[10,0]]], V:[[[0,0],[5,14],[10,0]]], W:[[[0,0],[2,14],[5,7],[8,14],[10,0]]],
  X:[[[0,0],[10,14]],[[10,0],[0,14]]], Y:[[[0,0],[5,7],[10,0]],[[5,7],[5,14]]], Z:[[[0,0],[10,0],[0,14],[10,14]]],
  '0':[[[5,0],[8,1],[10,4],[10,10],[8,13],[5,14],[2,13],[0,10],[0,4],[2,1],[5,0]]],
  '1':[[[2,3],[5,0],[5,14]],[[2,14],[8,14]]],
  '2':[[[0,3],[3,0],[8,0],[10,3],[10,5],[0,14],[10,14]]],
  '3':[[[0,1],[8,0],[10,3],[8,6],[4,7]],[[8,6],[10,10],[8,14],[0,13]]],
  '4':[[[8,14],[8,0],[0,9],[10,9]]],
  '5':[[[10,0],[1,0],[0,7],[7,6],[10,9],[9,13],[5,14],[0,12]]],
  '6':[[[9,1],[5,0],[2,3],[0,8],[1,12],[5,14],[9,12],[10,9],[8,7],[0,8]]],
  '7':[[[0,0],[10,0],[4,14]]],
  '8':[[[5,7],[2,6],[1,3],[3,0],[7,0],[9,3],[8,6],[5,7],[2,8],[0,11],[2,14],[8,14],[10,11],[8,8],[5,7]]],
  '9':[[[9,7],[2,8],[0,5],[1,2],[5,0],[9,2],[10,6],[8,11],[5,14],[1,13]]],
  '.':[[[4.5,13.5],[5,14]]], ',':[[[5,12],[4,15]]], '!':[[[5,0],[5,10]],[[5,13.5],[5,14]]], '?':[[[0,3],[2,0],[7,0],[10,3],[9,6],[5,8],[5,10]],[[5,13.5],[5,14]]], '-':[[[1,7],[9,7]]], "'": [[[5,0],[4,3]]]
};

const $ = (id) => document.getElementById(id);
let selectedSize = 'medium';
let currentResult = null;
let toastTimer = null;
const SIZE_FACTOR = {small:0.62, medium:0.82, large:1};

function cleanText(value) {
  // The first robot font supports capitals, digits, spaces and a few simple marks.
  return value.toUpperCase().replace(/[^A-Z0-9 .,!?'-]/g, '').slice(0, 12);
}

function makeStrokes(text) {
  const strokes = [];
  let cursorX = 0;
  const advance = 13;
  for (const character of text) {
    if (character === ' ') { cursorX += 7; continue; }
    const glyph = FONT[character];
    if (!glyph) { cursorX += advance; continue; }
    glyph.forEach((stroke, strokeIndex) => {
      strokes.push({
        character,
        strokeIndex,
        points: stroke.map(([x,y]) => [Number((x + cursorX).toFixed(3)), Number(y.toFixed(3))])
      });
    });
    cursorX += advance;
  }
  return {strokes, width: Math.max(0, cursorX - (text.endsWith(' ') ? 7 : text.length ? 3 : 0)), height:14};
}

function svgPath(points) {
  return points.map(([x,y], index) => `${index ? 'L' : 'M'} ${x.toFixed(2)} ${y.toFixed(2)}`).join(' ');
}

function renderPreview() {
  const input = $('wordInput');
  const text = cleanText(input.value);
  if (input.value !== text) input.value = text;
  $('characterCount').textContent = `${text.length} / 12`;
  const svg = $('textPreview');
  const caption = $('previewCaption');

  if (!text.trim()) {
    svg.innerHTML = '<text x="100" y="67" text-anchor="middle" class="placeholder-text">TYPE SOMETHING!</text>';
    $('strokeCount').textContent = '0';
    $('letterCount').textContent = '0';
    $('lineCount').textContent = '1';
    $('prepareBtn').disabled = true;
    $('downloadBtn').disabled = true;
    caption.textContent = 'Your writing will appear here';
    currentResult = null;
    return;
  }

  const result = makeStrokes(text);
  const factor = SIZE_FACTOR[selectedSize];
  const fitScale = Math.min(168 / Math.max(result.width, 1), 78 / result.height);
  const scale = fitScale * factor;
  const renderedWidth = result.width * scale;
  const renderedHeight = result.height * scale;
  const offsetX = (200 - renderedWidth) / 2;
  const offsetY = (120 - renderedHeight) / 2;

  const visiblePaths = result.strokes.map(stroke => {
    const points = stroke.points.map(([x,y]) => [offsetX + x * scale, offsetY + y * scale]);
    return `<path d="${svgPath(points)}" />`;
  }).join('');
  svg.innerHTML = `<g class="writing-lines">${visiblePaths}</g>`;

  currentResult = {
    format: 'robodraw-strokes-v1',
    text,
    selectedPreviewSize: selectedSize,
    coordinateSystem: {type:'single-line-font-grid', units:'font units', origin:'top-left', width:result.width, height:result.height, note:'These are font-grid pen strokes, not calibrated robot coordinates or millimetres.'},
    strokes: result.strokes
  };
  $('strokeCount').textContent = String(result.strokes.length);
  $('letterCount').textContent = String([...text].filter(char => char !== ' ').length);
  $('lineCount').textContent = '1';
  $('prepareBtn').disabled = false;
  $('downloadBtn').disabled = false;
  $('previewCaption').textContent = text;
  $('previewSizeLabel').textContent = selectedSize[0].toUpperCase() + selectedSize.slice(1);
}

function showToast(message) {
  const toast = $('toast');
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2600);
}

$('wordInput').addEventListener('input', renderPreview);
$('previewBtn').addEventListener('click', () => {
  renderPreview();
  if (currentResult) showToast('Your writing preview is ready!');
  else showToast('Type a letter or word first.');
});
$('clearBtn').addEventListener('click', () => {
  $('wordInput').value = '';
  renderPreview();
  $('wordInput').focus();
});
document.querySelectorAll('.word-chip').forEach(button => button.addEventListener('click', () => {
  $('wordInput').value = button.dataset.word;
  renderPreview();
}));
document.querySelectorAll('.size-option').forEach(button => button.addEventListener('click', () => {
  selectedSize = button.dataset.size;
  document.querySelectorAll('.size-option').forEach(option => option.classList.toggle('active', option === button));
  $('previewSizeLabel').textContent = selectedSize[0].toUpperCase() + selectedSize.slice(1);
  renderPreview();
}));
$('prepareBtn').addEventListener('click', () => {
  if (!currentResult) return;
  showToast('Your pen-stroke paths are ready for robot calibration.');
});
$('downloadBtn').addEventListener('click', () => {
  if (!currentResult) return;
  const blob = new Blob([JSON.stringify(currentResult, null, 2)], {type:'application/json'});
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `robodraw-${currentResult.text.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'') || 'writing'}-strokes.json`;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
  showToast('Stroke data saved. This is not robot-ready motion data yet.');
});

renderPreview();
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}));
}

// Picture mode: every gallery illustration is rendered as black pen-style line art.
// These SVG paths also provide the source geometry for a later robot-path exporter.
const pictureNames = {cat:'Happy cat',butterfly:'Butterfly',rocket:'Rocket',flower:'Flower',star:'Star',fish:'Fish'};
const PICTURE_ART = {
  cat: [
    'M48 43 L48 20 L67 34 Q80 28 93 34 L112 20 L112 43 Q124 55 124 72 Q124 96 80 99 Q36 96 36 72 Q36 55 48 43 Z',
    'M59 61 Q59 56 63 56 Q67 56 67 61', 'M93 61 Q93 56 97 56 Q101 56 101 61',
    'M74 72 L80 76 L86 72 Z', 'M80 76 Q77 84 70 82', 'M80 76 Q83 84 90 82',
    'M43 72 L20 65 M43 80 L18 82 M117 72 L140 65 M117 80 L142 82'
  ],
  butterfly: [
    'M78 55 C63 23 36 18 27 38 C17 61 40 78 78 68 C65 83 56 103 69 108 C81 112 86 91 82 68',
    'M82 55 C97 23 124 18 133 38 C143 61 120 78 82 68 C95 83 104 103 91 108 C79 112 74 91 78 68',
    'M80 42 Q75 26 63 20 M80 42 Q85 26 97 20',
    'M80 43 Q75 57 80 72 Q85 87 80 99',
    'M46 39 Q55 37 64 50 M114 39 Q105 37 96 50',
    'M45 62 Q57 60 67 68 M115 62 Q103 60 93 68',
    'M67 89 Q72 83 77 82 M93 89 Q88 83 83 82'
  ],
  rocket: [
    'M80 12 C60 28 55 50 55 77 L105 77 C105 50 100 28 80 12 Z',
    'M55 61 Q39 68 35 91 L57 82', 'M105 61 Q121 68 125 91 L103 82',
    'M55 77 L55 91 L70 84 M105 77 L105 91 L90 84',
    'M80 39 C72 39 67 45 67 53 C67 61 72 66 80 66 C88 66 93 61 93 53 C93 45 88 39 80 39 Z',
    'M70 91 Q63 102 70 112 Q80 106 80 94 Q80 106 90 112 Q97 102 90 91'
  ],
  flower: [
    'M80 45 C65 37 62 22 72 20 C79 18 82 29 80 45',
    'M80 45 C87 29 98 18 105 24 C113 32 99 43 80 45',
    'M80 45 C99 45 112 54 106 64 C101 72 88 62 80 45',
    'M80 45 C90 63 88 79 77 79 C66 79 69 58 80 45',
    'M80 45 C62 58 47 60 44 49 C41 38 63 35 80 45',
    'M80 45 C67 31 66 12 78 10 C91 8 91 29 80 45',
    'M80 76 Q78 94 80 112',
    'M79 91 Q58 76 48 88 Q56 106 79 101',
    'M81 100 Q100 82 112 91 Q106 109 81 110',
    'M76 45 Q80 39 84 45 Q84 52 80 54 Q76 52 76 45 Z'
  ],
  star: [
    'M80 10 L94 51 L138 53 L103 79 L116 112 L80 91 L44 112 L57 79 L22 53 L66 51 Z',
    'M25 22 L28 31 L37 34 L28 37 L25 46 L22 37 L13 34 L22 31 Z',
    'M132 17 L135 26 L144 29 L135 32 L132 41 L129 32 L120 29 L129 26 Z'
  ],
  fish: [
    'M25 61 Q50 22 100 43 Q114 49 122 61 Q114 73 100 79 Q50 100 25 61 Z',
    'M121 61 L145 38 L145 84 Z',
    'M70 39 Q80 23 94 36 Q84 43 70 39 Z',
    'M70 83 Q83 99 96 84 Q84 77 70 83 Z',
    'M48 43 Q58 61 48 79',
    'M37 52 Q47 61 37 70',
    'M58 55 Q58 50 63 50 Q68 50 68 55'
  ]
};

let selectedPictureSize = 'medium';
let uploadedPictureUrl = null;
let selectedDrawingId = 'cat';

function lineArtSvg(id, extraClass = '') {
  const paths = PICTURE_ART[id] || PICTURE_ART.cat;
  const body = paths.map(d => `<path d="${d}" />`).join('');
  return `<svg class="line-art ${extraClass}" viewBox="0 0 160 120" role="img" aria-label="${pictureNames[id] || 'Line drawing'}" xmlns="http://www.w3.org/2000/svg"><g class="art-lines">${body}</g></svg>`;
}

function renderGalleryThumbnails() {
  document.querySelectorAll('.drawing-card').forEach(card => {
    const thumb = card.querySelector('.drawing-thumb');
    if (thumb) thumb.innerHTML = lineArtSvg(card.dataset.drawing);
  });
}

function scalePicturePreview() {
  const scale = {small:0.68, medium:1, large:1.18}[selectedPictureSize];
  $('pictureArt').style.transform = `scale(${scale})`;
}

function showBuiltInPicture(id) {
  selectedDrawingId = id;
  $('pictureArt').innerHTML = lineArtSvg(id, 'large-art');
  $('pictureArt').classList.remove('uploaded-sketch');
  $('drawingSelectedName').textContent = pictureNames[id];
  scalePicturePreview();
}

function makePenPreview(image) {
  // Convert a colour image into a monochrome edge drawing (white paper, black lines).
  // This is a visual preview, not yet calibrated motion data for the robot.
  const maxWidth = 520;
  const maxHeight = 360;
  const ratio = Math.min(maxWidth / image.naturalWidth, maxHeight / image.naturalHeight, 1);
  const width = Math.max(1, Math.round(image.naturalWidth * ratio));
  const height = Math.max(1, Math.round(image.naturalHeight * ratio));
  const source = document.createElement('canvas');
  source.width = width;
  source.height = height;
  const sourceContext = source.getContext('2d', {willReadFrequently:true});
  sourceContext.fillStyle = '#ffffff';
  sourceContext.fillRect(0, 0, width, height);
  sourceContext.drawImage(image, 0, 0, width, height);

  const pixels = sourceContext.getImageData(0, 0, width, height).data;
  const gray = new Float32Array(width * height);
  for (let i = 0, p = 0; i < gray.length; i++, p += 4) {
    gray[i] = 0.299 * pixels[p] + 0.587 * pixels[p + 1] + 0.114 * pixels[p + 2];
  }

  // Light 3x3 smoothing reduces tiny colour speckles before edge detection.
  const smooth = new Float32Array(gray.length);
  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      let sum = 0;
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) sum += gray[(y + dy) * width + (x + dx)];
      }
      smooth[y * width + x] = sum / 9;
    }
  }

  const output = document.createElement('canvas');
  output.width = width;
  output.height = height;
  const outputContext = output.getContext('2d');
  const result = outputContext.createImageData(width, height);
  for (let i = 0; i < width * height; i++) {
    const offset = i * 4;
    result.data[offset] = 255;
    result.data[offset + 1] = 255;
    result.data[offset + 2] = 255;
    result.data[offset + 3] = 255;
  }

  const threshold = 82;
  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const i = y * width + x;
      const a = smooth[i - width - 1], b = smooth[i - width], c = smooth[i - width + 1];
      const d = smooth[i - 1], f = smooth[i + 1];
      const g = smooth[i + width - 1], h = smooth[i + width], j = smooth[i + width + 1];
      const gx = -a + c - 2 * d + 2 * f - g + j;
      const gy = -a - 2 * b - c + g + 2 * h + j;
      const magnitude = Math.sqrt(gx * gx + gy * gy);
      if (magnitude > threshold) {
        const offset = i * 4;
        result.data[offset] = 20;
        result.data[offset + 1] = 24;
        result.data[offset + 2] = 29;
      }
    }
  }
  outputContext.putImageData(result, 0, 0);
  return output;
}

function setMode(mode) {
  const drawing = mode === 'draw';
  $('drawingArea').hidden = !drawing;
  $('typingArea').hidden = drawing;
  $('drawModeBtn').classList.toggle('active', drawing);
  $('typeModeBtn').classList.toggle('active', !drawing);
}

renderGalleryThumbnails();
showBuiltInPicture('cat');
$('drawModeBtn').addEventListener('click', () => setMode('draw'));
$('typeModeBtn').addEventListener('click', () => setMode('type'));

document.querySelectorAll('.category-chip').forEach(chip => chip.addEventListener('click', () => {
  document.querySelectorAll('.category-chip').forEach(item => item.classList.toggle('active', item === chip));
  document.querySelectorAll('.drawing-card').forEach(card => {
    card.hidden = chip.dataset.category !== 'all' && card.dataset.category !== chip.dataset.category;
  });
}));

document.querySelectorAll('.drawing-card').forEach(card => card.addEventListener('click', () => {
  document.querySelectorAll('.drawing-card').forEach(item => item.classList.toggle('selected', item === card));
  if (uploadedPictureUrl) {
    URL.revokeObjectURL(uploadedPictureUrl);
    uploadedPictureUrl = null;
  }
  showBuiltInPicture(card.dataset.drawing);
}));

document.querySelectorAll('[data-picture-size]').forEach(button => button.addEventListener('click', () => {
  selectedPictureSize = button.dataset.pictureSize;
  document.querySelectorAll('[data-picture-size]').forEach(item => item.classList.toggle('active', item === button));
  scalePicturePreview();
}));

$('imageUpload').addEventListener('change', event => {
  const file = event.target.files && event.target.files[0];
  if (!file) return;
  const allowed = ['image/png', 'image/jpeg', 'image/svg+xml'];
  const extensionAllowed = /\.(png|jpe?g|svg)$/i.test(file.name);
  if (!allowed.includes(file.type) && !extensionAllowed) {
    showToast('Please choose a PNG, JPG or SVG picture.');
    event.target.value = '';
    return;
  }
  if (uploadedPictureUrl) URL.revokeObjectURL(uploadedPictureUrl);
  uploadedPictureUrl = URL.createObjectURL(file);
  const image = new Image();
  image.onload = () => {
    try {
      const sketch = makePenPreview(image);
      $('pictureArt').replaceChildren(sketch);
      $('pictureArt').classList.add('uploaded-sketch');
      $('pictureArt').style.transform = 'scale(1)';
      $('drawingSelectedName').textContent = file.name;
      document.querySelectorAll('.drawing-card').forEach(item => item.classList.remove('selected'));
      showToast('Colour image changed to a black-line pen preview!');
    } catch (error) {
      showToast('This image could not be processed. Try a simpler PNG or JPG.');
    }
  };
  image.onerror = () => showToast('Could not open that image. Please try another file.');
  image.src = uploadedPictureUrl;
});

$('preparePictureBtn').addEventListener('click', () => {
  showToast('Pen-style preview is ready. Robot paths will be enabled after image tracing and arm calibration.');
});

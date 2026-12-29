'use strict';
// No compiler or third-party dependency. Defer execution until the HTML exists.
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
function read(file) { return fs.readFileSync(path.join(root, file), 'utf8'); }
function uri(file, mime) {
  return 'data:' + mime + ';base64,' + fs.readFileSync(path.join(root, file)).toString('base64');
}
const pdfs = new Set();
const scripts = [];
const licenses = [];
const css = read('styles.css').replace(/url\("(assets\/fonts\/[^"]+\.woff2)"\)/g, (_, file) => {
  licenses.push(read(file.replace('.woff2', '-LICENSE.txt')));
  return 'url("' + uri(file, 'font/woff2') + '")';
});
const page = read('index.html')
  .replaceAll('assets/mark.svg', uri('assets/mark.svg', 'image/svg+xml'))
  .replace('<link rel="stylesheet" href="styles.css">', () => '<style>\n' + css + '\n</style>')
  .replace(/ *<script defer src="([^"]+)"><\/script>\s*/g, (_, file) => {
    const source = read(file).replace(/output\/pdf\/[\w-]+\.pdf/g, pdf => {
      pdfs.add(pdf);
      return uri(pdf, 'application/pdf');
    });
    scripts.push('<script>\n' + source.replace(/<\/script>/gi, '<\\/script>') + '\n</script>');
    return '\n';
  })
  .replace('</body>', () => scripts.join('\n') + '\n</body>')
  .replace('</head>', () => '<!--\nFont licenses\n' + licenses.join('\n').replaceAll('-->', '-- >') + '\n-->\n</head>');
if (scripts.length !== 4 || licenses.length !== 4 || pdfs.size !== 2) {
  throw new Error('The offline build is missing an asset.');
}
const dest = path.join(root, 'output', 'Learning-Machines.html');
fs.mkdirSync(path.dirname(dest), { recursive: true });
fs.writeFileSync(dest, page);
console.log('Wrote ' + dest + ' (' + Buffer.byteLength(page) + ' bytes)');

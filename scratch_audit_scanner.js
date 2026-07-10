const fs = require('fs');
const path = require('path');

const targets = [
  path.join(__dirname, 'app'),
  path.join(__dirname, 'repositories')
];

const patterns = [
  '.split(',
  '.toLowerCase(',
  '.toUpperCase(',
  '.localeCompare(',
  '.substring(',
  '.includes(',
  '.startsWith(',
  '.endsWith(',
  '.map(',
  '.filter(',
  '.reduce('
];

const found = [];

function scanDir(dir) {
  if (!fs.existsSync(dir)) return;
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const fullPath = path.join(dir, file);
    const stat = fs.statSync(fullPath);
    if (stat.isDirectory()) {
      if (file !== 'node_modules' && file !== '.next') {
        scanDir(fullPath);
      }
    } else if (file.endsWith('.ts') || file.endsWith('.tsx') || file.endsWith('.js') || file.endsWith('.jsx')) {
      const content = fs.readFileSync(fullPath, 'utf8');
      const lines = content.split('\n');
      lines.forEach((line, idx) => {
        const lineNum = idx + 1;
        patterns.forEach(pattern => {
          if (line.includes(pattern)) {
            found.push({
              file: path.relative(__dirname, fullPath).replace(/\\/g, '/'),
              lineNum,
              pattern,
              content: line.trim()
            });
          }
        });
      });
    }
  }
}

targets.forEach(scanDir);

fs.writeFileSync(path.join(__dirname, 'scan_results.json'), JSON.stringify(found, null, 2), 'utf8');
console.log(`Successfully wrote ${found.length} occurrences to scan_results.json`);

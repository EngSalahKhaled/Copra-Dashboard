const fs = require('fs');
const path = require('path');

const scanResults = JSON.parse(fs.readFileSync(path.join(__dirname, 'scan_results.json'), 'utf8'));

const targetPatterns = [
  'app/(dashboard)/sales/invoices/',
  'app/(dashboard)/purchases/invoices/',
  'app/(dashboard)/sales/quotations/',
  'app/(dashboard)/reports/',
  'app/(dashboard)/purchases/vendors/',
  'app/(dashboard)/inventory/products/',
  'app/(dashboard)/inventory/warehouses/',
  'app/(dashboard)/finance/accounts/',
  'repositories/'
];

const filtered = scanResults.filter(item => {
  return targetPatterns.some(pat => item.file.includes(pat));
});

let output = `Filtered down to ${filtered.length} occurrences in target files.\n`;

const fileGroups = {};
filtered.forEach(item => {
  if (!fileGroups[item.file]) fileGroups[item.file] = [];
  fileGroups[item.file].push(item);
});

Object.keys(fileGroups).forEach(file => {
  output += `\n=== File: ${file} (${fileGroups[file].length} occurrences) ===\n`;
  fileGroups[file].forEach(item => {
    output += `  Line ${item.lineNum}: [${item.pattern}]  ${item.content}\n`;
  });
});

fs.writeFileSync(path.join(__dirname, 'filtered_scan_results.txt'), output, 'utf8');
console.log(`Successfully wrote filtered results to filtered_scan_results.txt`);

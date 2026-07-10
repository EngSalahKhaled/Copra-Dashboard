const fs = require('fs');
const path = require('path');

const baseDir = path.join(__dirname, 'app', '(dashboard)');
const pages = [];

function scanDir(dir) {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const fullPath = path.join(dir, file);
    const stat = fs.statSync(fullPath);
    if (stat.isDirectory()) {
      scanDir(fullPath);
    } else if (file === 'page.tsx') {
      pages.push(fullPath);
    }
  }
}

scanDir(baseDir);

const report = [];

for (const page of pages) {
  const content = fs.readFileSync(page, 'utf8');
  const relativePath = path.relative(__dirname, page).replace(/\\/g, '/');
  
  const usesSupabase = content.includes('createClient') || content.includes('@/lib/supabase');
  const usesApi = content.includes('@/services/api') || content.includes('api.get') || content.includes('api.post') || content.includes('api.put') || content.includes('api.delete');
  const usesFetch = content.includes('fetch(');
  const usesLocalMock = content.includes('MOCK_DATA') || content.includes('mockData');
  
  let method = 'Unknown';
  if (usesSupabase) {
    method = 'Supabase Direct';
  } else if (usesApi) {
    method = 'API Axios Client';
  } else if (usesFetch) {
    method = 'Fetch';
  } else if (usesLocalMock) {
    method = 'Local Mock Data';
  } else {
    method = 'Static UI/Clean Client';
  }
  
  report.push({
    path: relativePath,
    method,
    usesSupabase,
    usesApi,
    usesFetch,
    usesLocalMock
  });
}

console.log(JSON.stringify(report, null, 2));

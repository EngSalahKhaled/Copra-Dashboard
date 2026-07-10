const fs = require('fs');
const path = require('path');

const baseDir = path.join(__dirname, 'app', '(dashboard)');
const filesToMigrate = [];

function findFiles(dir) {
  const list = fs.readdirSync(dir);
  for (const file of list) {
    const fullPath = path.join(dir, file);
    const stat = fs.statSync(fullPath);
    if (stat.isDirectory()) {
      findFiles(fullPath);
    } else if (file === 'page.tsx') {
      filesToMigrate.push(fullPath);
    }
  }
}

findFiles(baseDir);

console.log(`Found ${filesToMigrate.length} pages to audit for migration.`);

for (const file of filesToMigrate) {
  let content = fs.readFileSync(file, 'utf8');
  let original = content;
  const normalizedFile = file.replace(/\\/g, '/');
  
  // 1. Swap supabase client with repositories/dbRepository
  if (content.includes("from '@/lib/supabase/client'") || content.includes('from "@/lib/supabase/client"')) {
    content = content.replace(/import\s+\{\s*createClient\s*\}\s+from\s+['"]@\/lib\/supabase\/client['"];?/g, 
      "import { db } from '@/repositories/dbRepository';");
    content = content.replace(/const\s+supabase\s*=\s*createClient\(\);?/g, 
      "const supabase = db;");
  }
  
  // 2. Settings pages: swap settings api calls with settingsRepository
  if (normalizedFile.endsWith('accounting/settings/page.tsx') || normalizedFile.endsWith('finance/settings/page.tsx') || normalizedFile.endsWith('sales/settings/page.tsx')) {
    content = content.replace(/import\s+api\s+from\s+['"]@\/services\/api['"];?/g,
      "import { settingsRepository } from '@/repositories/settingsRepository';");
    
    // Replace api.get('/settings')
    content = content.replace(/await\s+api\.get\(['"]\/settings['"]\)/g,
      "await settingsRepository.getSettings(user?.companyId)");
    
    // Replace api.put('/settings', ...)
    content = content.replace(/await\s+api\.put\(['"]\/settings['"]\s*,\s*(\{[\s\S]+?\})\)/g, (match, body) => {
      return `await settingsRepository.updateSettings(user?.companyId, ${body})`;
    });
    
    // Replace response check since settingsRepository returns settings object directly or null
    // e.g. response.data.success and response.data.settings
    // We can replace the variable assignment from:
    // const response = await api.get('/settings');
    // if (response.data.success && response.data.settings) { const s = response.data.settings; ... }
    // to:
    // const s = await settingsRepository.getSettings(user?.companyId);
    // if (s) { ... }
    content = content.replace(/const\s+response\s*=\s*await\s+settingsRepository\.getSettings\(user\?\.companyId\);?\s*if\s*\(response\.data\.success\s*&&\s*response\.data\.settings\)\s*\{\s*const\s+s\s*=\s*response\.data\.settings;/g,
      "const s = await settingsRepository.getSettings(user?.companyId);\n        if (s) {");
    
    content = content.replace(/const\s+currentRes\s*=\s*await\s+settingsRepository\.getSettings\(user\?\.companyId\);\s*const\s+current\s*=\s*currentRes\.data\.settings\s*\|\|\s*\{\};/g,
      "const current = await settingsRepository.getSettings(user?.companyId) || {};");
      
    content = content.replace(/response\.data\.success/g, 'response');
    content = content.replace(/err\.response\?\.data\?\.error/g, 'err.message');
  }
  
  if (content !== original) {
    fs.writeFileSync(file, content, 'utf8');
    const rel = path.relative(__dirname, file).replace(/\\/g, '/');
    console.log(`[MIGRATED] ${rel}`);
  }
}

console.log('Migration scan completed.');

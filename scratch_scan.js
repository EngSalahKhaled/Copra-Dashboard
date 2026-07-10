const fs = require('fs');
const path = require('path');
const { createClient } = require('@supabase/supabase-js');

// Parse .env.local file
const envPath = path.join(__dirname, '.env.local');
let supabaseUrl = '';
let supabaseKey = '';

if (fs.existsSync(envPath)) {
  const envContent = fs.readFileSync(envPath, 'utf8');
  envContent.split('\n').forEach(line => {
    const match = line.match(/^\s*([\w.-]+)\s*=\s*(.*)?\s*$/);
    if (match) {
      const key = match[1];
      let value = match[2] || '';
      if (value.startsWith('"') && value.endsWith('"')) {
        value = value.slice(1, -1);
      }
      if (key === 'NEXT_PUBLIC_SUPABASE_URL') supabaseUrl = value.trim();
      if (key === 'NEXT_PUBLIC_SUPABASE_ANON_KEY') supabaseKey = value.trim();
    }
  });
}

if (!supabaseUrl || !supabaseKey) {
  console.error('Error: Could not read NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY from .env.local');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

const tables = [
  'profiles',
  'customers',
  'products',
  'orders',
  'invoices',
  'coupons',
  'CompanySetting',
  'Employee',
  'Department',
  'ActivityLog',
  'Session'
];

async function scan() {
  console.log('--- SUPABASE DATABASE SCAN REPORT ---');
  console.log(`URL: ${supabaseUrl}`);
  console.log('------------------------------------');
  
  for (const table of tables) {
    try {
      const { data, error, status } = await supabase
        .from(table)
        .select('*')
        .limit(1);
      
      if (error) {
        if (error.message.includes('does not exist')) {
          console.log(`[ABSENT]  Table: ${table} - Does not exist in the database (Code: ${error.code})`);
        } else {
          console.log(`[ERROR]   Table: ${table} - Query failed: ${error.message} (Code: ${error.code})`);
        }
      } else {
        const columns = data && data.length > 0 ? Object.keys(data[0]) : null;
        console.log(`[PRESENT] Table: ${table} - Exists (HTTP Status ${status})`);
        if (columns) {
          console.log(`          Columns detected: ${columns.join(', ')}`);
        } else {
          console.log(`          Columns: (Empty table, no rows available to inspect)`);
        }
      }
    } catch (err) {
      console.log(`[EXCEPTION] Table: ${table} - Exception: ${err.message}`);
    }
  }
}

scan();

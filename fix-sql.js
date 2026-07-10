const fs = require('fs');
let sql = fs.readFileSync('d:/new-dashboard/supabase_schema.sql', 'utf8');
sql = sql.replace(/create table public\./g, 'create table if not exists public.');
sql = sql.replace(/create policy "([^"]+)" on public\.([^\s]+)/g, 'drop policy if exists "$1" on public.$2;\ncreate policy "$1" on public.$2');
fs.writeFileSync('d:/new-dashboard/supabase_schema.sql', sql);
console.log("SQL fixed!");

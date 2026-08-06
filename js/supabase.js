// supabase.js
const SUPABASE_URL = 'https://bazdgotwoimbulcoogyv.supabase.co'; // GANTI PAKE PUNYA LU
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJhemRnb3R3b2ltYnVsY29vZ3l2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODQ2MDkxMDMsImV4cCI6MjEwMDE4NTEwM30.91D_i5IaS3LckuO8oma7uKoDTdMm0zk5G7_mF7aqevw'; // GANTI PAKE PUNYA LU

const supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
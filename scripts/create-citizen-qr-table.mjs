import { query } from '../lib/db.js';
import fs from 'fs';

async function createCitizenQRTable() {
  try {
    console.log('Creating citizen_qr_codes table...');
    
    const sql = fs.readFileSync('./scripts/create-citizen-qr-table.sql', 'utf8');
    await query(sql);
    
    console.log('✅ citizen_qr_codes table created successfully');
    
    // Check if table exists
    const result = await query("SELECT table_name FROM information_schema.tables WHERE table_name = 'citizen_qr_codes'");
    console.log('Table exists:', result.rows.length > 0);
    
    if (result.rows.length > 0) {
      // Show table structure
      const structure = await query(`
        SELECT 
            column_name,
            data_type,
            is_nullable,
            column_default
        FROM information_schema.columns 
        WHERE table_name = 'citizen_qr_codes' 
        ORDER BY ordinal_position
      `);
      
      console.log('\nTable structure:');
      console.table(structure.rows);
    }
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error creating table:', error.message);
    process.exit(1);
  }
}

createCitizenQRTable();

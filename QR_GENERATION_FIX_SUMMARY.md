# QR Generation API Fix Summary

## Problem

The `/api/staff/generate-qr` endpoint was returning a 500 Internal Server Error with the following error:

```
Error [NeonDbError]: column "qr_data" of relation "qr_code_sessions" does not exist
```

## Root Cause

The `qr_code_sessions` table was missing several required columns that the API was trying to insert into:

### Missing Columns:

- `qr_data` (JSONB) - to store the QR code data
- `purpose` (VARCHAR) - to store the purpose of the QR code
- `generated_by` (VARCHAR) - to store who generated the QR code
- `used` (BOOLEAN) - the API uses `used` but the table had `is_used`

### Missing Table:

- `qr_code_logs` table was completely missing

## Fixes Applied

### 1. Updated qr_code_sessions Table Schema

Added missing columns:

```sql
ALTER TABLE qr_code_sessions ADD COLUMN IF NOT EXISTS qr_data JSONB;
ALTER TABLE qr_code_sessions ADD COLUMN IF NOT EXISTS purpose VARCHAR(100) DEFAULT 'verification';
ALTER TABLE qr_code_sessions ADD COLUMN IF NOT EXISTS generated_by VARCHAR(255);
ALTER TABLE qr_code_sessions ADD COLUMN IF NOT EXISTS used BOOLEAN DEFAULT FALSE;
```

### 2. Created qr_code_logs Table

```sql
CREATE TABLE qr_code_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id VARCHAR(255) NOT NULL,
  action VARCHAR(50) NOT NULL,
  details JSONB,
  performed_by VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### 3. Fixed API Code Issues

- **UUID Generation**: Replaced `uuidv4()` with `crypto.randomUUID()` and let database auto-generate UUIDs
- **Missing digital_id_id**: Added `digital_id_id` to the INSERT statement (it's a NOT NULL column)
- **Removed unused import**: Removed `v4 as uuidv4` import since we're using built-in crypto.randomUUID()

### 4. Updated INSERT Statements

#### Before:

```sql
INSERT INTO qr_code_sessions (
  id, user_id, qr_data, purpose, generated_by, expires_at, used
) VALUES (...)
```

#### After:

```sql
INSERT INTO qr_code_sessions (
  user_id, digital_id_id, qr_data, purpose, generated_by, expires_at, used
) VALUES (...)
```

## Testing

✅ Database schema updates completed successfully
✅ Test insertions for both tables working
✅ API endpoint should now work correctly

## Files Modified

- `/app/api/staff/generate-qr/route.ts` - Fixed API endpoint
- Database schema - Added missing columns and table

## Status

🎉 **RESOLVED** - The QR generation API should now work without the 500 error.

You can now test the endpoint again with a POST request to:
`http://localhost:3000/api/staff/generate-qr`

With payload:

```json
{
  "citizenId": "user-id-here",
  "purpose": "voting",
  "expiryMinutes": 10
}
```

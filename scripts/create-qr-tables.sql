-- QR Code Tables Creation Script
-- Run this to ensure QR code functionality works

-- QR Code Sessions table (stores active QR codes)
CREATE TABLE IF NOT EXISTS qr_code_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id VARCHAR(255) NOT NULL,
  digital_id_id UUID,
  expires_at TIMESTAMP NOT NULL,
  is_used BOOLEAN DEFAULT FALSE,
  used_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  purpose VARCHAR(100) DEFAULT 'verification',
  generated_by VARCHAR(255),
  qr_data JSONB
);

-- QR Code Logs table (for audit trail)
CREATE TABLE IF NOT EXISTS qr_code_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id VARCHAR(255) NOT NULL,
  action VARCHAR(50) NOT NULL,
  details JSONB,
  performed_by VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_qr_code_sessions_user_id ON qr_code_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_qr_code_sessions_expires_at ON qr_code_sessions(expires_at);
CREATE INDEX IF NOT EXISTS idx_qr_code_sessions_is_used ON qr_code_sessions(is_used);
CREATE INDEX IF NOT EXISTS idx_qr_code_logs_user_id ON qr_code_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_qr_code_logs_created_at ON qr_code_logs(created_at);

-- Cleanup function for expired sessions
CREATE OR REPLACE FUNCTION cleanup_expired_qr_sessions()
RETURNS void AS $$
BEGIN
  -- Clean up expired QR code sessions
  DELETE FROM qr_code_sessions 
  WHERE expires_at < NOW() AND is_used = FALSE;
  
  -- Clean up old logs (older than 30 days)
  DELETE FROM qr_code_logs 
  WHERE created_at < NOW() - INTERVAL '30 days';
END;
$$ LANGUAGE plpgsql;

-- Add foreign key constraints if the referenced tables exist
DO $$
BEGIN
  -- Check if users table exists and add foreign key
  IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'users') THEN
    -- Add foreign key for user_id if it doesn't exist
    IF NOT EXISTS (
      SELECT FROM information_schema.table_constraints 
      WHERE table_name = 'qr_code_sessions' 
      AND constraint_name = 'qr_code_sessions_user_id_fkey'
    ) THEN
      ALTER TABLE qr_code_sessions 
      ADD CONSTRAINT qr_code_sessions_user_id_fkey 
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE;
    END IF;
    
    -- Add foreign key for generated_by if it doesn't exist
    IF NOT EXISTS (
      SELECT FROM information_schema.table_constraints 
      WHERE table_name = 'qr_code_sessions' 
      AND constraint_name = 'qr_code_sessions_generated_by_fkey'
    ) THEN
      ALTER TABLE qr_code_sessions 
      ADD CONSTRAINT qr_code_sessions_generated_by_fkey 
      FOREIGN KEY (generated_by) REFERENCES users(id) ON DELETE SET NULL;
    END IF;
    
    -- Add foreign key for qr_code_logs
    IF NOT EXISTS (
      SELECT FROM information_schema.table_constraints 
      WHERE table_name = 'qr_code_logs' 
      AND constraint_name = 'qr_code_logs_user_id_fkey'
    ) THEN
      ALTER TABLE qr_code_logs 
      ADD CONSTRAINT qr_code_logs_user_id_fkey 
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE;
    END IF;
  END IF;

  -- Check if digital_ids table exists and add foreign key
  IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'digital_ids') THEN
    IF NOT EXISTS (
      SELECT FROM information_schema.table_constraints 
      WHERE table_name = 'qr_code_sessions' 
      AND constraint_name = 'qr_code_sessions_digital_id_fkey'
    ) THEN
      ALTER TABLE qr_code_sessions 
      ADD CONSTRAINT qr_code_sessions_digital_id_fkey 
      FOREIGN KEY (digital_id_id) REFERENCES digital_ids(id) ON DELETE CASCADE;
    END IF;
  END IF;
END $$;

-- Insert sample data for testing (only if tables are empty)
DO $$
BEGIN
  -- Only insert if no QR sessions exist
  IF NOT EXISTS (SELECT 1 FROM qr_code_sessions LIMIT 1) THEN
    INSERT INTO qr_code_logs (user_id, action, details, performed_by)
    VALUES (
      'system',
      'qr_system_initialized',
      '{"message": "QR code system initialized", "timestamp": "' || NOW() || '"}',
      'system'
    );
  END IF;
END $$;

-- Comments for documentation
COMMENT ON TABLE qr_code_sessions IS 'Stores active QR code sessions with expiration times';
COMMENT ON TABLE qr_code_logs IS 'Audit trail for all QR code related activities';
COMMENT ON COLUMN qr_code_sessions.qr_data IS 'JSON data embedded in the QR code';
COMMENT ON COLUMN qr_code_sessions.purpose IS 'Purpose of the QR code (verification, banking, etc.)';
COMMENT ON FUNCTION cleanup_expired_qr_sessions() IS 'Cleans up expired QR sessions and old logs';

-- OCR Database Schema for Zimbabwe National eID Portal
-- This script adds OCR processing capabilities to the system

-- System Configuration table
CREATE TABLE IF NOT EXISTS system_config (
  key VARCHAR(100) PRIMARY KEY,
  value TEXT NOT NULL,
  description TEXT,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Add card_last_four column to payments table for bank card payments
ALTER TABLE payments ADD COLUMN IF NOT EXISTS card_last_four VARCHAR(4);

-- OCR Results table
CREATE TABLE IF NOT EXISTS ocr_results (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id VARCHAR(255) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  document_type VARCHAR(50) NOT NULL,
  file_name VARCHAR(255) NOT NULL,
  file_size BIGINT NOT NULL,
  extracted_text JSONB NOT NULL,
  confidence_score DECIMAL(3,2) NOT NULL CHECK (confidence_score >= 0 AND confidence_score <= 1),
  processing_time INTEGER NOT NULL, -- in milliseconds
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Add OCR processing columns to applications table
ALTER TABLE applications ADD COLUMN IF NOT EXISTS ocr_processed BOOLEAN DEFAULT FALSE;
ALTER TABLE applications ADD COLUMN IF NOT EXISTS ocr_processed_at TIMESTAMP;
ALTER TABLE applications ADD COLUMN IF NOT EXISTS ocr_confidence_score DECIMAL(3,2);

-- Document Verification table for OCR results
CREATE TABLE IF NOT EXISTS document_verifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  application_id UUID NOT NULL REFERENCES applications(id) ON DELETE CASCADE,
  document_type VARCHAR(50) NOT NULL,
  ocr_result_id UUID REFERENCES ocr_results(id),
  verification_status VARCHAR(20) DEFAULT 'pending' CHECK (verification_status IN ('pending', 'verified', 'failed', 'manual_review')),
  verification_notes TEXT,
  verified_by VARCHAR(255) REFERENCES users(id),
  verified_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- OCR Processing Logs table
CREATE TABLE IF NOT EXISTS ocr_processing_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id VARCHAR(255) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  document_type VARCHAR(50) NOT NULL,
  file_name VARCHAR(255) NOT NULL,
  processing_status VARCHAR(20) NOT NULL CHECK (processing_status IN ('started', 'completed', 'failed')),
  error_message TEXT,
  processing_duration INTEGER, -- in milliseconds
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_ocr_results_user_id ON ocr_results(user_id);
CREATE INDEX IF NOT EXISTS idx_ocr_results_document_type ON ocr_results(document_type);
CREATE INDEX IF NOT EXISTS idx_ocr_results_created_at ON ocr_results(created_at);
CREATE INDEX IF NOT EXISTS idx_document_verifications_application_id ON document_verifications(application_id);
CREATE INDEX IF NOT EXISTS idx_document_verifications_status ON document_verifications(verification_status);
CREATE INDEX IF NOT EXISTS idx_ocr_processing_logs_user_id ON ocr_processing_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_ocr_processing_logs_status ON ocr_processing_logs(processing_status);

-- Function to update application OCR status
CREATE OR REPLACE FUNCTION update_application_ocr_status()
RETURNS TRIGGER AS $$
BEGIN
  -- Update application OCR status when OCR results are added
  UPDATE applications 
  SET ocr_processed = TRUE,
      ocr_processed_at = NOW(),
      ocr_confidence_score = NEW.confidence_score
  WHERE id IN (
    SELECT application_id 
    FROM document_verifications 
    WHERE ocr_result_id = NEW.id
  );
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to automatically update application OCR status
CREATE TRIGGER trigger_update_application_ocr_status
  AFTER INSERT ON ocr_results
  FOR EACH ROW
  EXECUTE FUNCTION update_application_ocr_status();

-- Function to calculate overall OCR confidence for an application
CREATE OR REPLACE FUNCTION get_application_ocr_confidence(app_id UUID)
RETURNS DECIMAL(3,2) AS $$
DECLARE
  avg_confidence DECIMAL(3,2);
BEGIN
  SELECT AVG(ocr.confidence_score) INTO avg_confidence
  FROM ocr_results ocr
  JOIN document_verifications dv ON ocr.id = dv.ocr_result_id
  WHERE dv.application_id = app_id;
  
  RETURN COALESCE(avg_confidence, 0.0);
END;
$$ LANGUAGE plpgsql;

-- Insert sample OCR processing configuration
INSERT INTO system_config (key, value, description) VALUES
('ocr_enabled', 'true', 'Enable OCR processing for all documents'),
('ocr_confidence_threshold', '0.75', 'Minimum confidence score for automatic verification'),
('ocr_max_file_size_mb', '5', 'Maximum file size for OCR processing in MB'),
('ocr_supported_formats', '["pdf", "jpg", "jpeg", "png"]', 'Supported file formats for OCR processing')
ON CONFLICT (key) DO NOTHING;

-- Create view for OCR processing statistics
CREATE OR REPLACE VIEW ocr_processing_stats AS
SELECT 
  DATE(created_at) as processing_date,
  document_type,
  COUNT(*) as total_documents,
  COUNT(CASE WHEN confidence_score >= 0.9 THEN 1 END) as high_confidence,
  COUNT(CASE WHEN confidence_score >= 0.75 AND confidence_score < 0.9 THEN 1 END) as medium_confidence,
  COUNT(CASE WHEN confidence_score < 0.75 THEN 1 END) as low_confidence,
  AVG(confidence_score) as avg_confidence,
  AVG(processing_time) as avg_processing_time
FROM ocr_results
GROUP BY DATE(created_at), document_type
ORDER BY processing_date DESC, document_type;

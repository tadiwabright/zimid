-- Chatbot Sessions Table
CREATE TABLE IF NOT EXISTS chatbot_sessions (
    id VARCHAR(255) PRIMARY KEY,
    user_id VARCHAR(255),
    current_step VARCHAR(100) NOT NULL DEFAULT 'greeting',
    application_data JSONB NOT NULL,
    messages JSONB NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Chatbot Documents Table
CREATE TABLE IF NOT EXISTS chatbot_documents (
    id SERIAL PRIMARY KEY,
    session_id VARCHAR(255) NOT NULL,
    document_type VARCHAR(50) NOT NULL,
    filename VARCHAR(255) NOT NULL,
    file_path TEXT NOT NULL,
    file_size INTEGER NOT NULL,
    mime_type VARCHAR(100) NOT NULL,
    ocr_data JSONB,
    verified BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (session_id) REFERENCES chatbot_sessions(id) ON DELETE CASCADE
);

-- Chatbot Payments Table
CREATE TABLE IF NOT EXISTS chatbot_payments (
    id SERIAL PRIMARY KEY,
    application_id VARCHAR(255) NOT NULL,
    user_id VARCHAR(255),
    payment_id VARCHAR(255) UNIQUE NOT NULL,
    reference VARCHAR(100) UNIQUE NOT NULL,
    method VARCHAR(20) NOT NULL CHECK (method IN ('card', 'ecocash', 'innbucks')),
    amount DECIMAL(10,2) NOT NULL,
    currency VARCHAR(3) DEFAULT 'USD',
    status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'failed')),
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
);

-- Indexes for better performance
CREATE INDEX IF NOT EXISTS idx_chatbot_sessions_user_id ON chatbot_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_chatbot_sessions_updated_at ON chatbot_sessions(updated_at);
CREATE INDEX IF NOT EXISTS idx_chatbot_documents_session_id ON chatbot_documents(session_id);
CREATE INDEX IF NOT EXISTS idx_chatbot_documents_type ON chatbot_documents(document_type);
CREATE INDEX IF NOT EXISTS idx_chatbot_payments_application_id ON chatbot_payments(application_id);
CREATE INDEX IF NOT EXISTS idx_chatbot_payments_user_id ON chatbot_payments(user_id);
CREATE INDEX IF NOT EXISTS idx_chatbot_payments_status ON chatbot_payments(status);

-- Update existing applications table to support chatbot submissions
ALTER TABLE applications 
ADD COLUMN IF NOT EXISTS source VARCHAR(20) DEFAULT 'web' CHECK (source IN ('web', 'chatbot'));

-- Add payment reference to applications table
ALTER TABLE applications 
ADD COLUMN IF NOT EXISTS payment_reference VARCHAR(100);

-- Add OCR verification status to applications
ALTER TABLE applications 
ADD COLUMN IF NOT EXISTS ocr_verified BOOLEAN DEFAULT FALSE;

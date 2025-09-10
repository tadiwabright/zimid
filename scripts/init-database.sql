-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Users table
CREATE TABLE IF NOT EXISTS users (
  id VARCHAR(255) PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  first_name VARCHAR(100) NOT NULL,
  last_name VARCHAR(100) NOT NULL,
  phone VARCHAR(20),
  role VARCHAR(20) DEFAULT 'citizen' CHECK (role IN ('citizen', 'staff', 'admin')),
  is_verified BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Applications table
CREATE TABLE IF NOT EXISTS applications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id VARCHAR(255) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  type VARCHAR(20) NOT NULL CHECK (type IN ('first-time', 'renewal', 'replacement')),
  status VARCHAR(30) DEFAULT 'submitted' CHECK (status IN ('submitted', 'under-review', 'approved', 'biometric-pending', 'completed', 'rejected')),
  personal_info JSONB NOT NULL,
  documents JSONB,
  selected_office VARCHAR(255),
  submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  estimated_completion DATE,
  digital_id_generated BOOLEAN DEFAULT FALSE
);

-- Digital IDs table
CREATE TABLE IF NOT EXISTS digital_ids (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id VARCHAR(255) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  application_id UUID REFERENCES applications(id),
  id_number VARCHAR(50) UNIQUE NOT NULL,
  issue_date DATE NOT NULL,
  expiry_date DATE NOT NULL,
  status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'expired', 'revoked')),
  digital_signature VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Appointments table
CREATE TABLE IF NOT EXISTS appointments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id VARCHAR(255) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  application_id UUID REFERENCES applications(id),
  office_id VARCHAR(255),
  date DATE NOT NULL,
  time TIME NOT NULL,
  type VARCHAR(20) NOT NULL CHECK (type IN ('biometric', 'collection', 'verification')),
  status VARCHAR(20) DEFAULT 'confirmed' CHECK (status IN ('confirmed', 'completed', 'cancelled', 'rescheduled')),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Offices table
CREATE TABLE IF NOT EXISTS offices (
  id VARCHAR(255) PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  address TEXT NOT NULL,
  phone VARCHAR(20),
  email VARCHAR(255),
  hours VARCHAR(100),
  services TEXT[],
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Notifications table
CREATE TABLE IF NOT EXISTS notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id VARCHAR(255) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  type VARCHAR(50) NOT NULL,
  title VARCHAR(255) NOT NULL,
  message TEXT,
  application_id UUID REFERENCES applications(id),
  is_read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_applications_user_id ON applications(user_id);
CREATE INDEX IF NOT EXISTS idx_applications_status ON applications(status);
CREATE INDEX IF NOT EXISTS idx_applications_type ON applications(type);
CREATE INDEX IF NOT EXISTS idx_digital_ids_user_id ON digital_ids(user_id);
CREATE INDEX IF NOT EXISTS idx_digital_ids_status ON digital_ids(status);
CREATE INDEX IF NOT EXISTS idx_appointments_user_id ON appointments(user_id);
CREATE INDEX IF NOT EXISTS idx_appointments_date ON appointments(date);
CREATE INDEX IF NOT EXISTS idx_notifications_user_id ON notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_is_read ON notifications(is_read);

-- Insert sample offices
INSERT INTO offices (id, name, address, phone, email, hours, services) VALUES
('harare-central', 'Harare Central Registry Office', '1 Borrowdale Road, Harare', '+263 4 123 4567', 'harare@registrar.gov.zw', 'Monday-Friday: 8:00 AM - 4:30 PM', ARRAY['ID Applications', 'ID Collection', 'Document Verification']),
('bulawayo-main', 'Bulawayo Main Registry Office', '45 Fife Street, Bulawayo', '+263 9 876 5432', 'bulawayo@registrar.gov.zw', 'Monday-Friday: 8:00 AM - 4:30 PM', ARRAY['ID Applications', 'ID Collection', 'Document Verification']),
('gweru-office', 'Gweru Registry Office', '23 Main Street, Gweru', '+263 54 321 0987', 'gweru@registrar.gov.zw', 'Monday-Friday: 8:00 AM - 4:30 PM', ARRAY['ID Applications', 'ID Collection']),
('mutare-office', 'Mutare Registry Office', '67 Herbert Chitepo Street, Mutare', '+263 20 654 3210', 'mutare@registrar.gov.zw', 'Monday-Friday: 8:00 AM - 4:30 PM', ARRAY['ID Applications', 'ID Collection'])
ON CONFLICT (id) DO NOTHING;

-- Insert sample staff user (password is 'password123')
INSERT INTO users (id, email, password_hash, first_name, last_name, phone, role, is_verified) VALUES
('staff_001', 'staff@registrar.gov.zw', '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj/s2Pv6/1qa', 'Registry', 'Staff', '+263 4 123 4567', 'staff', true)
ON CONFLICT (id) DO NOTHING;

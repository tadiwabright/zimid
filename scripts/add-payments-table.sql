-- Add payments table to track all payment transactions
CREATE TABLE IF NOT EXISTS payments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    application_id UUID NOT NULL REFERENCES applications(id) ON DELETE CASCADE,
    amount DECIMAL(10,2) NOT NULL,
    currency VARCHAR(3) DEFAULT 'USD',
    method VARCHAR(20) NOT NULL, -- 'ecocash', 'innbucks', 'card', 'bank'
    reference VARCHAR(50) UNIQUE NOT NULL,
    phone_number VARCHAR(20), -- For mobile money payments
    transaction_id VARCHAR(100), -- External payment provider transaction ID
    status VARCHAR(20) DEFAULT 'pending', -- 'pending', 'completed', 'failed', 'refunded'
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    -- Indexes for better performance
    INDEX idx_payments_user_id (user_id),
    INDEX idx_payments_application_id (application_id),
    INDEX idx_payments_reference (reference),
    INDEX idx_payments_status (status),
    INDEX idx_payments_created_at (created_at)
);

-- Add payment status to applications table
ALTER TABLE applications 
ADD COLUMN IF NOT EXISTS payment_status VARCHAR(20) DEFAULT 'pending',
ADD COLUMN IF NOT EXISTS payment_reference VARCHAR(50),
ADD COLUMN IF NOT EXISTS payment_amount DECIMAL(10,2);

-- Update existing applications to set payment status
UPDATE applications 
SET payment_status = CASE 
    WHEN type = 'first-time' THEN 'not_required'
    ELSE 'pending'
END
WHERE payment_status IS NULL;

-- Add payment method preferences to users table
ALTER TABLE users 
ADD COLUMN IF NOT EXISTS preferred_payment_method VARCHAR(20) DEFAULT 'ecocash',
ADD COLUMN IF NOT EXISTS mobile_money_number VARCHAR(20);

-- Create payment notifications table
CREATE TABLE IF NOT EXISTS payment_notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    payment_id UUID NOT NULL REFERENCES payments(id) ON DELETE CASCADE,
    type VARCHAR(20) NOT NULL, -- 'sms', 'email', 'push'
    recipient VARCHAR(100) NOT NULL,
    message TEXT NOT NULL,
    status VARCHAR(20) DEFAULT 'pending', -- 'pending', 'sent', 'failed'
    sent_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    INDEX idx_payment_notifications_payment_id (payment_id),
    INDEX idx_payment_notifications_status (status)
);

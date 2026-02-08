-- OpenClaw SaaS Database Schema
-- Run this in Supabase SQL Editor: https://app.supabase.com/project/YOUR_PROJECT/sql

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================================
-- CUSTOMERS TABLE - Store all customer information
-- ============================================================================
CREATE TABLE customers (
  id TEXT PRIMARY KEY,                          -- customer-{timestamp}
  name TEXT NOT NULL,                           -- Company/Bot name
  email TEXT NOT NULL UNIQUE,                   -- Email address
  app_id TEXT NOT NULL,                         -- DigitalOcean App ID
  endpoint TEXT NOT NULL UNIQUE,                -- Customer's unique URL
  status TEXT NOT NULL DEFAULT 'provisioning',  -- Status: provisioning, active, failed, deleted
  api_key TEXT UNIQUE,                          -- Optional: API key for future use
  stripe_customer_id TEXT UNIQUE,               -- Future: Stripe customer ID
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Create indexes for common queries
CREATE INDEX idx_customers_email ON customers(email);
CREATE INDEX idx_customers_app_id ON customers(app_id);
CREATE INDEX idx_customers_status ON customers(status);
CREATE INDEX idx_customers_created_at ON customers(created_at DESC);

-- ============================================================================
-- AUDIT_LOG TABLE - Track all actions for debugging & compliance
-- ============================================================================
CREATE TABLE audit_log (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  customer_id TEXT REFERENCES customers(id) ON DELETE CASCADE,
  action TEXT NOT NULL,                         -- provision_start, provision_success, update_env, restart, etc
  status TEXT NOT NULL DEFAULT 'pending',       -- pending, success, failed
  details JSONB,                                -- Extra context (errors, response data, etc)
  error_message TEXT,                           -- If failed, what went wrong
  created_at TIMESTAMP DEFAULT NOW()
);

-- Create index for audit queries
CREATE INDEX idx_audit_log_customer_id ON audit_log(customer_id);
CREATE INDEX idx_audit_log_created_at ON audit_log(created_at DESC);
CREATE INDEX idx_audit_log_action ON audit_log(action);

-- ============================================================================
-- ALERTS TABLE - Optional: Track errors and alerts
-- ============================================================================
CREATE TABLE alerts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  customer_id TEXT REFERENCES customers(id) ON DELETE CASCADE,
  type TEXT NOT NULL,                           -- provisioning_failed, unhealthy, quota_exceeded
  message TEXT NOT NULL,
  severity TEXT DEFAULT 'warning',              -- info, warning, critical
  resolved BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT NOW(),
  resolved_at TIMESTAMP
);

-- ============================================================================
-- ROW LEVEL SECURITY (Optional - for multi-tenancy safety)
-- ============================================================================
-- Note: If you add a user system later, use RLS to prevent cross-customer data access

-- ============================================================================
-- CREATE VIEWS for common queries
-- ============================================================================

-- Recent customers
CREATE VIEW recent_customers AS
SELECT id, name, email, endpoint, status, created_at
FROM customers
ORDER BY created_at DESC
LIMIT 10;

-- Active customers
CREATE VIEW active_customers AS
SELECT id, name, email, endpoint, status, created_at, updated_at
FROM customers
WHERE status = 'active'
ORDER BY created_at DESC;

-- Failed provisioning attempts
CREATE VIEW failed_provisioning AS
SELECT c.id, c.name, c.email, al.error_message, al.created_at
FROM customers c
JOIN audit_log al ON c.id = al.customer_id
WHERE al.action = 'provision_start' AND al.status = 'failed'
ORDER BY al.created_at DESC;

-- ============================================================================
-- FUNCTIONS & TRIGGERS (Optional - for automation)
-- ============================================================================

-- Automatically update updated_at timestamp
CREATE OR REPLACE FUNCTION update_customers_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER customers_updated_at_trigger
BEFORE UPDATE ON customers
FOR EACH ROW
EXECUTE FUNCTION update_customers_updated_at();

-- ============================================================================
-- GRANTS (if using separate DB user)
-- ============================================================================
-- GRANT SELECT, INSERT, UPDATE ON customers TO db_user;
-- GRANT SELECT, INSERT ON audit_log TO db_user;
-- GRANT SELECT ON audit_log TO db_user;

CREATE TABLE IF NOT EXISTS software_attachments (
  id uuid PRIMARY KEY,
  product varchar(60) NOT NULL,
  filename varchar(180) NOT NULL,
  bytes integer NOT NULL CHECK (bytes > 0 AND bytes <= 26214400),
  provider varchar(10) NOT NULL CHECK (provider IN ('local', 's3')),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS software_attachments_created_idx ON software_attachments (created_at DESC);

CREATE TABLE IF NOT EXISTS integration_checks (
  channel varchar(20) PRIMARY KEY CHECK (channel IN ('email', 'whatsapp', 'storage')),
  passed boolean NOT NULL,
  checked_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS integration_settings (
  channel varchar(20) PRIMARY KEY CHECK (channel IN ('email', 'whatsapp')),
  account varchar(255),
  api_version varchar(12)
);

UPDATE inquiries
SET kind = 'demo'
WHERE source IS NULL AND kind = 'enquiry' AND message LIKE E'Demo request\nPhone: %\nPreferred date: %';

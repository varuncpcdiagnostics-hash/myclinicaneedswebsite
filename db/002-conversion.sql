ALTER TABLE inquiries ADD COLUMN IF NOT EXISTS kind varchar(20) NOT NULL DEFAULT 'enquiry';
ALTER TABLE inquiries ADD COLUMN IF NOT EXISTS phone varchar(30);
ALTER TABLE inquiries ADD COLUMN IF NOT EXISTS preferred_date date;
ALTER TABLE inquiries ADD COLUMN IF NOT EXISTS source varchar(30);
CREATE INDEX IF NOT EXISTS inquiries_kind_created_idx ON inquiries (kind, created_at DESC);

CREATE TABLE IF NOT EXISTS testimonials (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  attribution varchar(150) NOT NULL,
  organization varchar(150) NOT NULL,
  quote varchar(1000) NOT NULL,
  published boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS demo_usage (
  product varchar(60) NOT NULL,
  day date NOT NULL DEFAULT current_date,
  starts integer NOT NULL DEFAULT 1,
  PRIMARY KEY (product, day)
);

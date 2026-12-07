CREATE TABLE IF NOT EXISTS inquiries (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  submission_id uuid NOT NULL UNIQUE,
  name varchar(100) NOT NULL,
  email varchar(254) NOT NULL,
  organization varchar(150) NOT NULL,
  service varchar(60) NOT NULL,
  message varchar(2000) NOT NULL,
  status varchar(20) NOT NULL DEFAULT 'new'
    CHECK (status IN ('new', 'in_progress', 'closed')),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS inquiries_created_idx ON inquiries (created_at DESC, id DESC);

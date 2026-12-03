CREATE TABLE IF NOT EXISTS booking_requests (
  id uuid PRIMARY KEY,
  created_at timestamptz NOT NULL DEFAULT now(),
  room text NOT NULL CHECK (room IN ('any','1','2','3','4','5','6','7','8')),
  arrival date NOT NULL,
  departure date NOT NULL CHECK (departure > arrival),
  guests integer NOT NULL CHECK (guests BETWEEN 1 AND 16),
  name varchar(100) NOT NULL,
  email varchar(200) NOT NULL,
  note varchar(600) NOT NULL DEFAULT ''
);
-- statement-breakpoint
CREATE INDEX IF NOT EXISTS booking_requests_created_at_idx
  ON booking_requests (created_at DESC);

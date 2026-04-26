-- Recruitment pipeline schema
-- Run this in your Postgres database.

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TABLE IF NOT EXISTS candidates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  stage text NOT NULL CHECK (stage IN ('APPLYING','SCREENING','INTERVIEW','TEST')),
  application_date date NOT NULL,
  overall_score numeric(3,1) NOT NULL DEFAULT 0,
  is_referred boolean NOT NULL DEFAULT false,
  assessment_status text NOT NULL CHECK (assessment_status IN ('NONE','PENDING','DONE')) DEFAULT 'NONE',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Optional seed data
INSERT INTO candidates (name, stage, application_date, overall_score, is_referred, assessment_status)
VALUES
('Marlon Reynolds','APPLYING','2023-10-29',3.5,true,'NONE'),
('Kristi Sipes','SCREENING','2023-10-20',3.5,false,'NONE'),
('Cameron Dickens','INTERVIEW','2023-09-03',4.0,false,'PENDING'),
('Lola Kirlin','TEST','2023-09-03',4.5,true,'DONE')
ON CONFLICT DO NOTHING;

USE NSB_HR;

-- HR Admin Users
IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='users' AND xtype='U')
CREATE TABLE users (
  id            INT IDENTITY(1,1) PRIMARY KEY,
  username      NVARCHAR(100) NOT NULL UNIQUE,
  password_hash NVARCHAR(255) NOT NULL,
  full_name     NVARCHAR(150),
  role          NVARCHAR(50) DEFAULT 'hr',
  is_active     BIT DEFAULT 1,
  created_at    DATETIME DEFAULT GETDATE()
);

-- Job Positions
IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='job_positions' AND xtype='U')
CREATE TABLE job_positions (
  id          INT IDENTITY(1,1) PRIMARY KEY,
  title       NVARCHAR(150) NOT NULL,
  division    NVARCHAR(150),
  type        NVARCHAR(50),   -- Full-time | Part-time | Project-based
  location    NVARCHAR(100),
  description NVARCHAR(MAX),
  is_open     BIT DEFAULT 1,
  created_at  DATETIME DEFAULT GETDATE()
);

-- Applicants (core profile)
IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='applicants' AND xtype='U')
CREATE TABLE applicants (
  id                  INT IDENTITY(1,1) PRIMARY KEY,
  reference_no        NVARCHAR(50) NOT NULL UNIQUE,
  position_id         INT REFERENCES job_positions(id),
  position_type       NVARCHAR(20),  -- Technical | Non-Technical
  status              NVARCHAR(50) DEFAULT 'Pending',
  -- Pending | Shortlisted | For Interview | Passed | Hold | Rejected | Hired
  resume_path         NVARCHAR(255),  -- Path to uploaded resume PDF
  created_at          DATETIME DEFAULT GETDATE(),
  updated_at          DATETIME DEFAULT GETDATE()
);

-- AQR Forms (personal info)
IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='aqr_forms' AND xtype='U')
CREATE TABLE aqr_forms (
  id                  INT IDENTITY(1,1) PRIMARY KEY,
  applicant_id        INT REFERENCES applicants(id) ON DELETE CASCADE,
  last_name           NVARCHAR(100),
  first_name          NVARCHAR(100),
  middle_name         NVARCHAR(100),
  address             NVARCHAR(255),
  town_city           NVARCHAR(100),
  province            NVARCHAR(100),
  age                 INT,
  date_of_birth       DATE,
  place_of_birth      NVARCHAR(150),
  religion            NVARCHAR(100),
  telephone           NVARCHAR(50),
  cellphone           NVARCHAR(50),
  email               NVARCHAR(150),
  civil_status        NVARCHAR(50),
  spouse_name         NVARCHAR(150),
  num_children        INT,
  sss_no              NVARCHAR(50),
  philhealth_no       NVARCHAR(50),
  pagibig_no          NVARCHAR(50),
  tin_no              NVARCHAR(50),
  emergency_contact   NVARCHAR(150),
  emergency_relation  NVARCHAR(100),
  emergency_tel       NVARCHAR(50),
  how_did_you_know    NVARCHAR(100),
  worked_with_nsb     BIT DEFAULT 0,
  other_skills        NVARCHAR(500),
  photo_path          NVARCHAR(255)
);

-- AQR Education
IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='aqr_education' AND xtype='U')
CREATE TABLE aqr_education (
  id              INT IDENTITY(1,1) PRIMARY KEY,
  applicant_id    INT REFERENCES applicants(id) ON DELETE CASCADE,
  level           NVARCHAR(50),  -- Post Graduate | College | Vocational | Secondary
  school          NVARCHAR(200),
  course          NVARCHAR(200),
  year_entered    NVARCHAR(20),
  year_completed  NVARCHAR(20)
);

-- AQR Employment
IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='aqr_employment' AND xtype='U')
CREATE TABLE aqr_employment (
  id              INT IDENTITY(1,1) PRIMARY KEY,
  applicant_id    INT REFERENCES applicants(id) ON DELETE CASCADE,
  company         NVARCHAR(200),
  position_held   NVARCHAR(150),
  date_employed   NVARCHAR(100),
  reason_leaving  NVARCHAR(255),
  job_description NVARCHAR(500)
);

-- AQR Trainings & Seminars
IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='aqr_trainings' AND xtype='U')
CREATE TABLE aqr_trainings (
  id              INT IDENTITY(1,1) PRIMARY KEY,
  applicant_id    INT REFERENCES applicants(id) ON DELETE CASCADE,
  topic           NVARCHAR(200),
  date            NVARCHAR(50),
  provider        NVARCHAR(200)
);

-- Interview Records
IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='interview_records' AND xtype='U')
CREATE TABLE interview_records (
  id              INT IDENTITY(1,1) PRIMARY KEY,
  applicant_id    INT REFERENCES applicants(id) ON DELETE CASCADE,
  stage           NVARCHAR(50),  -- Initial | Final
  date_interviewed DATE,
  interviewer_id  INT REFERENCES users(id),
  notes           NVARCHAR(MAX),
  recommendation  NVARCHAR(50),  -- Passed | Hold | Did not qualify
  created_at      DATETIME DEFAULT GETDATE()
);

-- Interview Scores (criteria 1-10)
IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='interview_scores' AND xtype='U')
CREATE TABLE interview_scores (
  id              INT IDENTITY(1,1) PRIMARY KEY,
  interview_id    INT REFERENCES interview_records(id) ON DELETE CASCADE,
  criteria_no     INT,
  criteria_name   NVARCHAR(100),
  score           DECIMAL(5,2),
  total           DECIMAL(5,2),
  average         DECIMAL(5,2)
);

-- Interview Schedule
IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='interview_schedule' AND xtype='U')
CREATE TABLE interview_schedule (
  id              INT IDENTITY(1,1) PRIMARY KEY,
  applicant_id    INT REFERENCES applicants(id) ON DELETE CASCADE,
  interviewer_id  INT REFERENCES users(id),
  stage           NVARCHAR(50),
  scheduled_date  DATE,
  scheduled_time  TIME,
  location        NVARCHAR(150),
  status          NVARCHAR(50) DEFAULT 'Scheduled',
  -- Scheduled | Done | Cancelled | No Show
  created_at      DATETIME DEFAULT GETDATE()
);

-- Bot Sessions (tracks chat state per applicant)
IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='bot_sessions' AND xtype='U')
CREATE TABLE bot_sessions (
  id              INT IDENTITY(1,1) PRIMARY KEY,
  session_key     NVARCHAR(100) NOT NULL UNIQUE,
  applicant_id    INT REFERENCES applicants(id),
  stage           NVARCHAR(50),  -- application | initial_interview | final_interview
  current_step    INT DEFAULT 0,
  data_collected  NVARCHAR(MAX), -- JSON blob of collected answers
  is_complete     BIT DEFAULT 0,
  created_at      DATETIME DEFAULT GETDATE(),
  updated_at      DATETIME DEFAULT GETDATE()
);

-- Bot Logs (full conversation history)
IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='bot_logs' AND xtype='U')
CREATE TABLE bot_logs (
  id              INT IDENTITY(1,1) PRIMARY KEY,
  session_key     NVARCHAR(100),
  applicant_id    INT REFERENCES applicants(id),
  stage           NVARCHAR(50),
  sender          NVARCHAR(20),  -- bot | user
  message         NVARCHAR(MAX),
  created_at      DATETIME DEFAULT GETDATE()
);

-- Auto-Generated Messages Log
IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='auto_messages' AND xtype='U')
CREATE TABLE auto_messages (
  id              INT IDENTITY(1,1) PRIMARY KEY,
  applicant_id    INT REFERENCES applicants(id) ON DELETE CASCADE,
  trigger_event   NVARCHAR(100),
  recipient_email NVARCHAR(150),
  subject         NVARCHAR(255),
  message         NVARCHAR(MAX),
  is_sent         BIT DEFAULT 0,
  sent_at         DATETIME,
  created_at      DATETIME DEFAULT GETDATE()
);

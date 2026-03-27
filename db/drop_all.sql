USE NSB_HR;

-- Drop in dependency order (children first)
DROP TABLE IF EXISTS MessageLogs;
DROP TABLE IF EXISTS ChatLogs;
DROP TABLE IF EXISTS Interviews;
DROP TABLE IF EXISTS Employment;
DROP TABLE IF EXISTS Trainings;
DROP TABLE IF EXISTS Education;
DROP TABLE IF EXISTS auto_messages;
DROP TABLE IF EXISTS bot_logs;
DROP TABLE IF EXISTS bot_sessions;
DROP TABLE IF EXISTS interview_schedule;
DROP TABLE IF EXISTS interview_scores;
DROP TABLE IF EXISTS interview_records;
DROP TABLE IF EXISTS aqr_trainings;
DROP TABLE IF EXISTS aqr_employment;
DROP TABLE IF EXISTS aqr_education;
DROP TABLE IF EXISTS aqr_forms;
DROP TABLE IF EXISTS applicants;
DROP TABLE IF EXISTS Applicants;
DROP TABLE IF EXISTS job_positions;
DROP TABLE IF EXISTS Positions;
DROP TABLE IF EXISTS users;
DROP TABLE IF EXISTS Users;
GO

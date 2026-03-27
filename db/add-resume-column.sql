-- Add resume_path column to applicants table if it doesn't exist
IF NOT EXISTS (
  SELECT * FROM INFORMATION_SCHEMA.COLUMNS 
  WHERE TABLE_NAME = 'applicants' AND COLUMN_NAME = 'resume_path'
)
BEGIN
  ALTER TABLE applicants ADD resume_path NVARCHAR(255);
  PRINT 'Added resume_path column to applicants table';
END
ELSE
BEGIN
  PRINT 'resume_path column already exists';
END

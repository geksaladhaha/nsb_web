USE master;

-- Create SQL login 'hr' if not exists
IF NOT EXISTS (SELECT name FROM sys.server_principals WHERE name = 'hr')
BEGIN
    CREATE LOGIN hr WITH PASSWORD = 'HR@2026!', CHECK_POLICY = OFF;
END

-- Give hr login access to NSB_HR database
USE NSB_HR;

IF NOT EXISTS (SELECT name FROM sys.database_principals WHERE name = 'hr')
BEGIN
    CREATE USER hr FOR LOGIN hr;
END

-- Grant full access
ALTER ROLE db_owner ADD MEMBER hr;
GO

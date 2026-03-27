USE NSB_HR;

-- Default admin user (password: Admin@2026!)
-- bcrypt hash generated separately, placeholder here
INSERT INTO users (username, password_hash, full_name, role)
SELECT 'admin', '$2b$10$placeholder_replace_with_real_hash', 'NSB Administrator', 'admin'
WHERE NOT EXISTS (SELECT 1 FROM users WHERE username = 'admin');

-- Sample job positions
INSERT INTO job_positions (title, division, type, location)
SELECT 'Mechanical Engineer', 'Mechanical Division', 'Full-time', 'Cebu / Taguig, PH'
WHERE NOT EXISTS (SELECT 1 FROM job_positions WHERE title = 'Mechanical Engineer');

INSERT INTO job_positions (title, division, type, location)
SELECT 'Sheet Metal Fabricator', 'Fabrication', 'Full-time', 'Cebu, PH'
WHERE NOT EXISTS (SELECT 1 FROM job_positions WHERE title = 'Sheet Metal Fabricator');

INSERT INTO job_positions (title, division, type, location)
SELECT 'Electronics Technician', 'Electronics Division', 'Full-time', 'Taguig, PH'
WHERE NOT EXISTS (SELECT 1 FROM job_positions WHERE title = 'Electronics Technician');

INSERT INTO job_positions (title, division, type, location)
SELECT 'R&D Engineer', 'R&D / Gov''t Projects', 'Project-based', 'Taguig, PH'
WHERE NOT EXISTS (SELECT 1 FROM job_positions WHERE title = 'R&D Engineer');

INSERT INTO job_positions (title, division, type, location)
SELECT 'HR Assistant', 'Administration', 'Full-time', 'Cebu / Taguig, PH'
WHERE NOT EXISTS (SELECT 1 FROM job_positions WHERE title = 'HR Assistant');

INSERT INTO job_positions (title, division, type, location)
SELECT 'CNC Machinist', 'Mechanical Division', 'Full-time', 'Cebu, PH'
WHERE NOT EXISTS (SELECT 1 FROM job_positions WHERE title = 'CNC Machinist');

INSERT INTO job_positions (title, division, type, location)
SELECT 'PCB Layout Engineer', 'Electronics Division', 'Full-time', 'Taguig, PH'
WHERE NOT EXISTS (SELECT 1 FROM job_positions WHERE title = 'PCB Layout Engineer');

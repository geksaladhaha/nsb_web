# Resume Upload Feature

## Overview
Added resume upload functionality to the chat-based application flow. Applicants can now upload their resume in PDF format as the final step before submitting their application.

## Changes Made

### 1. Backend (server.js)
- Installed `multer` package for file handling
- Configured multer storage to save resumes in `public/uploads/resumes/`
- Added `/api/upload/resume` endpoint with validation:
  - Only PDF files allowed
  - Maximum file size: 5MB
  - Files named as `{reference_no}-resume.pdf`

### 2. Database (db/schema.sql)
- Added `resume_path` column to `applicants` table
- Migration script created: `db/add-resume-column.sql`

### 3. Frontend (public/pages/apply.html)
- Added hidden file input with id `resumeFile`
- Added upload button label with paperclip icon (📎)

### 4. Application Flow (public/js/apply.js)
- Added resume upload step at the end of the application flow
- New step: `{ key: '_resume_upload', isUpload: true }`
- Implemented `handleResumeUpload()` function with:
  - File type validation (PDF only)
  - File size validation (max 5MB)
  - Upload progress feedback
  - Error handling
- Added "Skip for now" option for applicants who don't have a resume ready
- Resume path stored in `collectedData._resume_upload`

### 5. Styling (public/css/apply.css)
- Added `.upload-btn` styles for the upload button
- Green gradient background to distinguish from send button

### 6. API Integration (routes/aqr.js)
- Updated to accept `resume_path` in request body
- Saves resume path to database when creating applicant record

## Usage

### For Applicants
1. Complete all application questions in the chat
2. At the final step, click the 📎 button to upload resume
3. Select a PDF file (max 5MB)
4. Wait for upload confirmation
5. Or click "Skip for now" to submit without resume

### For Developers
Run the migration to add the column to existing databases:
```bash
# Execute the migration script
sqlcmd -S your_server -d your_database -i db/add-resume-column.sql
```

## File Structure
```
public/
  uploads/
    resumes/          # Resume PDFs stored here
      {ref}-resume.pdf
```

## Validation Rules
- File type: PDF only (`application/pdf`)
- File size: Maximum 5MB
- Filename format: `{reference_no}-resume.pdf`

## Future Enhancements
- Add resume preview in HR dashboard
- Support additional file formats (DOC, DOCX)
- Add resume parsing/extraction
- Virus scanning for uploaded files

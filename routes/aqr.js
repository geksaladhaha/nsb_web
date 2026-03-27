const express = require('express');
const { getPool, sql } = require('../db/config');
const { generateRef } = require('../utils/refGenerator');
const router = express.Router();

// Save AQR form (called by bot after collecting all data)
router.post('/', async (req, res) => {
  const { applicant, aqr, education, employment, trainings, resume_path } = req.body;
  const pool = await getPool();
  const transaction = new sql.Transaction(pool);
  try {
    await transaction.begin();
    const ref = await generateRef(pool, sql);

    // Insert applicant
    const appResult = await new sql.Request(transaction)
      .input('ref', sql.NVarChar, ref)
      .input('position_id', sql.Int, applicant.position_id || null)
      .input('position_type', sql.NVarChar, applicant.position_type)
      .input('resume_path', sql.NVarChar, resume_path || null)
      .query(`INSERT INTO applicants (reference_no, position_id, position_type, resume_path)
              OUTPUT INSERTED.id VALUES (@ref, @position_id, @position_type, @resume_path)`);
    const applicantId = appResult.recordset[0].id;

    // Insert AQR form
    const r = new sql.Request(transaction);
    r.input('applicant_id', sql.Int, applicantId);
    Object.entries(aqr).forEach(([k, v]) => r.input(k, v));
    const cols = Object.keys(aqr).join(', ');
    const vals = Object.keys(aqr).map(k => `@${k}`).join(', ');
    await r.query(`INSERT INTO aqr_forms (applicant_id, ${cols}) VALUES (@applicant_id, ${vals})`);

    // Education, employment, trainings
    for (const edu of (education || [])) {
      await new sql.Request(transaction)
        .input('applicant_id', sql.Int, applicantId)
        .input('level', sql.NVarChar, edu.level)
        .input('school', sql.NVarChar, edu.school)
        .input('course', sql.NVarChar, edu.course)
        .input('year_entered', sql.NVarChar, edu.year_entered)
        .input('year_completed', sql.NVarChar, edu.year_completed)
        .query('INSERT INTO aqr_education (applicant_id, level, school, course, year_entered, year_completed) VALUES (@applicant_id, @level, @school, @course, @year_entered, @year_completed)');
    }

    await transaction.commit();

    // Send acknowledgement + interview link email
    if (aqr.email) {
      const { sendMail } = require('../utils/mailer');
      const firstName = aqr.first_name || 'Applicant';
      const interviewLink = `${process.env.APP_URL || 'http://localhost:3002'}/interview.html?ref=${ref}`;
      await sendMail({
        to: aqr.email,
        subject: 'Application Received – NSB Engineering',
        html: `
          <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto">
            <div style="background:linear-gradient(135deg,#0a2d6e,#1a9fd4);padding:28px 32px;border-radius:12px 12px 0 0;text-align:center">
              <h2 style="color:#fff;margin:0;font-size:22px">NSB Engineering</h2>
              <p style="color:rgba(255,255,255,.8);margin:4px 0 0;font-size:13px">Design and Fabrication</p>
            </div>
            <div style="background:#fff;padding:32px;border:1px solid #e0e8f5;border-top:none;border-radius:0 0 12px 12px">
              <p style="font-size:15px;color:#333">Dear <strong>${firstName}</strong>,</p>
              <p style="font-size:14px;color:#555;line-height:1.7">
                Thank you for applying to <strong>NSB Engineering Design and Fabrication</strong>. 
                We have successfully received your application.
              </p>
              <div style="background:#f5f8ff;border:1px solid #dde5f0;border-radius:10px;padding:16px 20px;margin:20px 0">
                <p style="margin:0;font-size:13px;color:#0a2d6e"><strong>Your Reference Number:</strong></p>
                <p style="margin:6px 0 0;font-size:22px;font-weight:900;color:#0a4fa6;letter-spacing:1px">${ref}</p>
              </div>
              <p style="font-size:14px;color:#555;line-height:1.7">
                As the next step, please complete your <strong>Initial Interview</strong> online by clicking the button below. 
                This is a chat-based interview — simply answer the questions honestly at your own pace.
              </p>
              <div style="text-align:center;margin:28px 0">
                <a href="${interviewLink}" 
                   style="background:linear-gradient(135deg,#0a4fa6,#1a9fd4);color:#fff;padding:14px 32px;border-radius:50px;text-decoration:none;font-size:14px;font-weight:700;display:inline-block">
                  Start Initial Interview →
                </a>
              </div>
              <p style="font-size:12px;color:#888;line-height:1.6">
                Or copy this link: <a href="${interviewLink}" style="color:#0a4fa6">${interviewLink}</a>
              </p>
              <hr style="border:none;border-top:1px solid #eef2f9;margin:24px 0"/>
              <p style="font-size:12px;color:#aaa;line-height:1.6">
                If you have any questions, contact us at 
                <a href="mailto:hr@nsbengineering.com.ph" style="color:#0a4fa6">hr@nsbengineering.com.ph</a><br/>
                NSB Engineering Design and Fabrication — Cebu &amp; Taguig, Philippines
              </p>
            </div>
          </div>
        `,
      });
    }

    res.json({ success: true, reference_no: ref, applicant_id: applicantId });
  } catch (err) {
    await transaction.rollback();
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;

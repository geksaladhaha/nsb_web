// Auto-generated message templates for 7 trigger events
const templates = {
  application_submitted: (name, position, ref) => ({
    subject: 'Application Received – NSB Engineering',
    html: `<p>Dear <strong>${name}</strong>,</p>
           <p>Thank you for applying to NSB Engineering for the <strong>${position}</strong> role.</p>
           <p>Your reference number is <strong>${ref}</strong>. We will reach out within 3–5 business days.</p>
           <p>Best regards,<br/>NSB Engineering HR Team</p>`,
  }),

  shortlisted: (name, position, date, time, ref) => ({
    subject: 'Interview Invitation – NSB Engineering',
    html: `<p>Dear <strong>${name}</strong>,</p>
           <p>You have been shortlisted for an <strong>Initial Interview</strong> for the ${position} role.</p>
           <p>Please complete your initial interview online via this link:</p>
           <p><a href="http://localhost:3002/interview.html?ref=${ref}">Click here to start your interview</a></p>
           <p>📅 Scheduled: <strong>${date}</strong> &nbsp; ⏰ <strong>${time}</strong></p>
           <p>Best regards,<br/>NSB Engineering HR Team</p>`,
  }),

  initial_passed: (name, position, date) => ({
    subject: 'Initial Interview Result – NSB Engineering',
    html: `<p>Dear <strong>${name}</strong>,</p>
           <p>Congratulations! You passed the Initial Interview for the <strong>${position}</strong> role.</p>
           <p>You are invited for a <strong>Final Interview</strong> on <strong>${date}</strong>. Details to follow.</p>
           <p>Best regards,<br/>NSB Engineering HR Team</p>`,
  }),

  final_hire: (name, position) => ({
    subject: 'Job Offer – NSB Engineering',
    html: `<p>Dear <strong>${name}</strong>,</p>
           <p>We are pleased to offer you the <strong>${position}</strong> role at NSB Engineering.</p>
           <p>Our HR team will send your job offer details shortly. Welcome to the team!</p>
           <p>Best regards,<br/>NSB Engineering HR Team</p>`,
  }),

  final_hold: (name) => ({
    subject: 'Application Update – NSB Engineering',
    html: `<p>Dear <strong>${name}</strong>,</p>
           <p>Thank you for your time and interest in NSB Engineering.</p>
           <p>We are placing your application on file and will contact you should a suitable opening arise.</p>
           <p>Best regards,<br/>NSB Engineering HR Team</p>`,
  }),

  final_reject: (name) => ({
    subject: 'Application Update – NSB Engineering',
    html: `<p>Dear <strong>${name}</strong>,</p>
           <p>Thank you for applying to NSB Engineering.</p>
           <p>After careful evaluation, we regret to inform you that we will not be moving forward with your application at this time. We wish you the best in your career.</p>
           <p>Best regards,<br/>NSB Engineering HR Team</p>`,
  }),

  onboarding: (name) => ({
    subject: 'Onboarding Documents – NSB Engineering',
    html: `<p>Dear <strong>${name}</strong>,</p>
           <p>Welcome to NSB Engineering! Please prepare the following documents for your first day:</p>
           <ul>
             <li>Resume</li><li>Photo (1x1 / 2x2)</li><li>Diploma</li>
             <li>Transcript of Records (TOR)</li><li>Employment Certificate</li>
             <li>SSS (E1)</li><li>Philhealth ID & MDR</li>
             <li>PAG-IBIG ID or MDF</li><li>TIN ID or 2316 Form</li><li>NBI Clearance</li>
           </ul>
           <p>Best regards,<br/>NSB Engineering HR Team</p>`,
  }),
};

module.exports = templates;

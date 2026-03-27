require('dotenv').config();
const { getPool, sql } = require('./config');

const samples = [
  {
    applicant: { position_id: 1, position_type: 'Technical', status: 'Shortlisted' },
    aqr: { last_name:'Reyes', first_name:'Maria', middle_name:'Santos', address:'123 Mabini St, Brgy. Lahug', town_city:'Cebu City', province:'Cebu', age:27, date_of_birth:'1998-05-14', place_of_birth:'Cebu City', religion:'Catholic', telephone:'032-2345678', cellphone:'09171234501', email:'maria.reyes@email.com', civil_status:'Single', sss_no:'34-5678901-2', philhealth_no:'1234567801', pagibig_no:'1234567801', tin_no:'123-456-789', emergency_contact:'Rosa Reyes', emergency_relation:'Mother', emergency_tel:'09171234500', how_did_you_know:'Online', worked_with_nsb:0, other_skills:'AutoCAD, SolidWorks, MS Office' },
    education: [{ level:'College', school:'University of San Carlos', course:'BS Mechanical Engineering', year_entered:'2016', year_completed:'2020' }],
    employment: [{ company:'ABC Manufacturing', position_held:'Junior Engineer', date_employed:'2020-2023', reason_leaving:'Career growth', job_description:'Designed jigs and fixtures for production line' }],
  },
  {
    applicant: { position_id: 2, position_type: 'Technical', status: 'Pending' },
    aqr: { last_name:'Garcia', first_name:'Jose', middle_name:'Cruz', address:'456 Rizal Ave, Brgy. Parian', town_city:'Cebu City', province:'Cebu', age:24, date_of_birth:'2001-08-22', place_of_birth:'Mandaue City', religion:'Catholic', telephone:'', cellphone:'09181234502', email:'jose.garcia@email.com', civil_status:'Single', sss_no:'34-5678902-3', philhealth_no:'1234567802', pagibig_no:'1234567802', tin_no:'234-567-890', emergency_contact:'Pedro Garcia', emergency_relation:'Father', emergency_tel:'09181234503', how_did_you_know:'Referrals', worked_with_nsb:0, other_skills:'Welding, Metal Cutting, Blueprint Reading' },
    education: [{ level:'Vocational', school:'TESDA Cebu', course:'Shielded Metal Arc Welding', year_entered:'2019', year_completed:'2020' }, { level:'Secondary', school:'Cebu City National High School', course:'', year_entered:'2015', year_completed:'2019' }],
    employment: [],
  },
  {
    applicant: { position_id: 3, position_type: 'Technical', status: 'For Interview' },
    aqr: { last_name:'Lim', first_name:'Angela', middle_name:'Tan', address:'789 Osmena Blvd, Brgy. Capitol', town_city:'Cebu City', province:'Cebu', age:26, date_of_birth:'1999-11-03', place_of_birth:'Cebu City', religion:'Protestant', telephone:'032-3456789', cellphone:'09191234503', email:'angela.lim@email.com', civil_status:'Single', sss_no:'34-5678903-4', philhealth_no:'1234567803', pagibig_no:'1234567803', tin_no:'345-678-901', emergency_contact:'Linda Lim', emergency_relation:'Mother', emergency_tel:'09191234504', how_did_you_know:'Online', worked_with_nsb:0, other_skills:'PCB Design, Altium Designer, Circuit Testing' },
    education: [{ level:'College', school:'Cebu Institute of Technology', course:'BS Electronics Engineering', year_entered:'2017', year_completed:'2021' }],
    employment: [{ company:'TechParts Inc.', position_held:'Electronics Technician', date_employed:'2021-2024', reason_leaving:'Better opportunity', job_description:'PCB assembly and quality inspection' }],
  },
  {
    applicant: { position_id: 4, position_type: 'Technical', status: 'Passed' },
    aqr: { last_name:'Mendoza', first_name:'Carlo', middle_name:'Bautista', address:'12 BGC High St, Brgy. Fort', town_city:'Taguig City', province:'Metro Manila', age:30, date_of_birth:'1995-03-17', place_of_birth:'Manila', religion:'Catholic', telephone:'02-8765432', cellphone:'09201234504', email:'carlo.mendoza@email.com', civil_status:'Married', spouse_name:'Ana Mendoza', num_children:1, sss_no:'34-5678904-5', philhealth_no:'1234567804', pagibig_no:'1234567804', tin_no:'456-789-012', emergency_contact:'Ana Mendoza', emergency_relation:'Spouse', emergency_tel:'09201234505', how_did_you_know:'Advertisement/Newspaper', worked_with_nsb:0, other_skills:'MATLAB, Python, Research Writing' },
    education: [{ level:'Post Graduate', school:'De La Salle University', course:'MS Mechanical Engineering', year_entered:'2020', year_completed:'2022' }, { level:'College', school:'University of the Philippines', course:'BS Mechanical Engineering', year_entered:'2013', year_completed:'2017' }],
    employment: [{ company:'DOST-ASTI', position_held:'Research Engineer', date_employed:'2017-2024', reason_leaving:'Project completion', job_description:'R&D on industrial automation systems' }],
  },
  {
    applicant: { position_id: 5, position_type: 'Non-Technical', status: 'Hired' },
    aqr: { last_name:'Santos', first_name:'Kristine', middle_name:'Flores', address:'34 Bonifacio St, Brgy. Poblacion', town_city:'Taguig City', province:'Metro Manila', age:25, date_of_birth:'2000-07-09', place_of_birth:'Quezon City', religion:'Catholic', telephone:'', cellphone:'09211234505', email:'kristine.santos@email.com', civil_status:'Single', sss_no:'34-5678905-6', philhealth_no:'1234567805', pagibig_no:'1234567805', tin_no:'567-890-123', emergency_contact:'Nora Santos', emergency_relation:'Mother', emergency_tel:'09211234506', how_did_you_know:'Online', worked_with_nsb:0, other_skills:'MS Office, HRIS, Recruitment, Payroll' },
    education: [{ level:'College', school:'Polytechnic University of the Philippines', course:'BS Psychology', year_entered:'2018', year_completed:'2022' }],
    employment: [{ company:'HR Solutions Corp.', position_held:'HR Assistant', date_employed:'2022-2024', reason_leaving:'Career advancement', job_description:'Recruitment, onboarding, and employee records management' }],
  },
  {
    applicant: { position_id: 1, position_type: 'Technical', status: 'Hold' },
    aqr: { last_name:'Villanueva', first_name:'Mark', middle_name:'Dela Rosa', address:'56 Colon St, Brgy. Ermita', town_city:'Cebu City', province:'Cebu', age:28, date_of_birth:'1997-12-25', place_of_birth:'Cebu City', religion:'Catholic', telephone:'032-4567890', cellphone:'09221234506', email:'mark.villanueva@email.com', civil_status:'Single', sss_no:'34-5678906-7', philhealth_no:'1234567806', pagibig_no:'1234567806', tin_no:'678-901-234', emergency_contact:'Elena Villanueva', emergency_relation:'Mother', emergency_tel:'09221234507', how_did_you_know:'Friends', worked_with_nsb:1, other_skills:'CNC Programming, G-Code, Mastercam' },
    education: [{ level:'College', school:'Cebu Technological University', course:'BS Mechanical Engineering Technology', year_entered:'2015', year_completed:'2019' }],
    employment: [{ company:'Precision Parts Co.', position_held:'CNC Operator', date_employed:'2019-2023', reason_leaving:'Company closure', job_description:'CNC machining of aerospace components' }, { company:'NSB Engineering', position_held:'Machinist (OJT)', date_employed:'2018-2019', reason_leaving:'OJT completion', job_description:'On-the-job training in machining division' }],
  },
  {
    applicant: { position_id: 6, position_type: 'Technical', status: 'Rejected' },
    aqr: { last_name:'Aquino', first_name:'Paolo', middle_name:'Ramos', address:'78 Session Rd, Brgy. Burnham', town_city:'Baguio City', province:'Benguet', age:22, date_of_birth:'2003-02-14', place_of_birth:'Baguio City', religion:'Catholic', telephone:'', cellphone:'09231234507', email:'paolo.aquino@email.com', civil_status:'Single', sss_no:'34-5678907-8', philhealth_no:'1234567807', pagibig_no:'1234567807', tin_no:'789-012-345', emergency_contact:'Rosa Aquino', emergency_relation:'Mother', emergency_tel:'09231234508', how_did_you_know:'Online', worked_with_nsb:0, other_skills:'Basic Machining' },
    education: [{ level:'College', school:'Baguio College of Technology', course:'BS Industrial Technology', year_entered:'2021', year_completed:'2025' }],
    employment: [],
  },
  {
    applicant: { position_id: 7, position_type: 'Technical', status: 'Shortlisted' },
    aqr: { last_name:'Torres', first_name:'Diana', middle_name:'Navarro', address:'90 McKinley Rd, Brgy. Fort', town_city:'Taguig City', province:'Metro Manila', age:29, date_of_birth:'1996-09-30', place_of_birth:'Makati City', religion:'Catholic', telephone:'02-9876543', cellphone:'09241234508', email:'diana.torres@email.com', civil_status:'Single', sss_no:'34-5678908-9', philhealth_no:'1234567808', pagibig_no:'1234567808', tin_no:'890-123-456', emergency_contact:'Carmen Torres', emergency_relation:'Mother', emergency_tel:'09241234509', how_did_you_know:'Referrals', worked_with_nsb:0, other_skills:'Altium Designer, KiCad, Eagle PCB, FPGA' },
    education: [{ level:'College', school:'Mapua University', course:'BS Electronics and Communications Engineering', year_entered:'2014', year_completed:'2018' }],
    employment: [{ company:'Integrated Microelectronics Inc.', position_held:'PCB Layout Engineer', date_employed:'2018-2024', reason_leaving:'Better compensation', job_description:'High-speed PCB layout for semiconductor equipment' }],
  },
];

async function seedApplicants() {
  const pool = await getPool();
  console.log('[SEED] Starting applicant seeding...');

  for (const s of samples) {
    try {
      // Generate ref
      const year = new Date().getFullYear();
      const countRes = await pool.request().query(`SELECT COUNT(*) AS total FROM applicants WHERE YEAR(created_at) = ${year}`);
      const count = countRes.recordset[0].total + 1;
      const ref = `NSB-${year}-${String(count).padStart(4,'0')}`;

      // Insert applicant
      const appRes = await pool.request()
        .input('ref', sql.NVarChar, ref)
        .input('position_id', sql.Int, s.applicant.position_id)
        .input('position_type', sql.NVarChar, s.applicant.position_type)
        .input('status', sql.NVarChar, s.applicant.status)
        .query(`INSERT INTO applicants (reference_no, position_id, position_type, status)
                OUTPUT INSERTED.id VALUES (@ref, @position_id, @position_type, @status)`);
      const applicantId = appRes.recordset[0].id;

      // Insert AQR
      const a = s.aqr;
      await pool.request()
        .input('applicant_id', sql.Int, applicantId)
        .input('last_name', sql.NVarChar, a.last_name)
        .input('first_name', sql.NVarChar, a.first_name)
        .input('middle_name', sql.NVarChar, a.middle_name||'')
        .input('address', sql.NVarChar, a.address||'')
        .input('town_city', sql.NVarChar, a.town_city||'')
        .input('province', sql.NVarChar, a.province||'')
        .input('age', sql.Int, a.age||null)
        .input('date_of_birth', sql.Date, a.date_of_birth||null)
        .input('place_of_birth', sql.NVarChar, a.place_of_birth||'')
        .input('religion', sql.NVarChar, a.religion||'')
        .input('telephone', sql.NVarChar, a.telephone||'')
        .input('cellphone', sql.NVarChar, a.cellphone||'')
        .input('email', sql.NVarChar, a.email||'')
        .input('civil_status', sql.NVarChar, a.civil_status||'')
        .input('spouse_name', sql.NVarChar, a.spouse_name||'')
        .input('num_children', sql.Int, a.num_children||0)
        .input('sss_no', sql.NVarChar, a.sss_no||'')
        .input('philhealth_no', sql.NVarChar, a.philhealth_no||'')
        .input('pagibig_no', sql.NVarChar, a.pagibig_no||'')
        .input('tin_no', sql.NVarChar, a.tin_no||'')
        .input('emergency_contact', sql.NVarChar, a.emergency_contact||'')
        .input('emergency_relation', sql.NVarChar, a.emergency_relation||'')
        .input('emergency_tel', sql.NVarChar, a.emergency_tel||'')
        .input('how_did_you_know', sql.NVarChar, a.how_did_you_know||'')
        .input('worked_with_nsb', sql.Bit, a.worked_with_nsb||0)
        .input('other_skills', sql.NVarChar, a.other_skills||'')
        .query(`INSERT INTO aqr_forms (applicant_id,last_name,first_name,middle_name,address,town_city,province,age,date_of_birth,place_of_birth,religion,telephone,cellphone,email,civil_status,spouse_name,num_children,sss_no,philhealth_no,pagibig_no,tin_no,emergency_contact,emergency_relation,emergency_tel,how_did_you_know,worked_with_nsb,other_skills)
                VALUES (@applicant_id,@last_name,@first_name,@middle_name,@address,@town_city,@province,@age,@date_of_birth,@place_of_birth,@religion,@telephone,@cellphone,@email,@civil_status,@spouse_name,@num_children,@sss_no,@philhealth_no,@pagibig_no,@tin_no,@emergency_contact,@emergency_relation,@emergency_tel,@how_did_you_know,@worked_with_nsb,@other_skills)`);

      // Education
      for (const e of s.education) {
        await pool.request()
          .input('applicant_id', sql.Int, applicantId)
          .input('level', sql.NVarChar, e.level)
          .input('school', sql.NVarChar, e.school)
          .input('course', sql.NVarChar, e.course)
          .input('year_entered', sql.NVarChar, e.year_entered)
          .input('year_completed', sql.NVarChar, e.year_completed)
          .query('INSERT INTO aqr_education (applicant_id,level,school,course,year_entered,year_completed) VALUES (@applicant_id,@level,@school,@course,@year_entered,@year_completed)');
      }

      // Employment
      for (const e of s.employment) {
        await pool.request()
          .input('applicant_id', sql.Int, applicantId)
          .input('company', sql.NVarChar, e.company)
          .input('position_held', sql.NVarChar, e.position_held)
          .input('date_employed', sql.NVarChar, e.date_employed)
          .input('reason_leaving', sql.NVarChar, e.reason_leaving)
          .input('job_description', sql.NVarChar, e.job_description)
          .query('INSERT INTO aqr_employment (applicant_id,company,position_held,date_employed,reason_leaving,job_description) VALUES (@applicant_id,@company,@position_held,@date_employed,@reason_leaving,@job_description)');
      }

      console.log(`  ✅ ${ref} — ${a.last_name}, ${a.first_name} (${s.applicant.status})`);
    } catch (e) {
      console.error(`  ❌ Failed: ${s.aqr.last_name} — ${e.message}`);
    }
  }

  console.log('[SEED] Done.');
  process.exit(0);
}

seedApplicants().catch(e => { console.error(e.message); process.exit(1); });

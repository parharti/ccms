/* RecruitAI redesign mockup: sample data and the screening rules it plays back.
   Everything here is invented sample data. The rules mirror the app's behaviour closely enough
   for a clickable mockup (must-haves decide eligibility, tolerance and exception tags, suitability
   score from weighted sections, ranking from lib/ranking.ts). The real decisions stay in the backend. */
(function () {
  'use strict';

  /* ---------- deterministic randomness ---------- */
  function rng(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0; a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const pick = (r, arr) => arr[Math.floor(r() * arr.length)];
  const hash = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };

  /* ---------- vocabulary (mirrors lib/format.ts) ---------- */
  const LABEL = {
    eligible: 'Eligible', not_eligible: 'Not eligible', needs_review: 'Needs manual review',
    eligible_with_exception: 'Eligible with exception', not_evaluated: 'Not screened yet',
    strong_exception: 'Strong candidate, with exception', awaiting_resume: 'Near miss: awaiting resume',
    close_miss: 'Not eligible, but scores well', resume_unavailable: 'Resume not retrieved',
    data_mismatch: 'Sheet–resume mismatch', gov_tag: 'Government experience',
    roster_only: 'Roster row only', resume_only: 'Resume only (no roster)',
    pending: 'Resume not fetched yet', fetching: 'Fetching resume…', fetched: 'Resume fetched', no_link: 'No resume link',
    documents_complete: 'Documents complete', documents_incomplete: 'Some documents missing', no_documents_found: 'No documents found',
    excel_row_not_found: 'Not found in roster', corrupt_zip: 'ZIP file unreadable',
    pass: 'Pass', fail: 'Fail', needs_review_criterion: 'Needs manual review',
    running: 'In progress', stopping: 'Stopping', stopped: 'Stopped', completed: 'Completed', failed: 'Failed',
  };
  const TONE = {
    eligible: 'success', pass: 'success', matched: 'success', verified: 'success', completed: 'success', fetched: 'success',
    strong_exception: 'success', eligible_with_exception: 'success', documents_complete: 'success',
    not_eligible: 'danger', fail: 'danger', mismatch: 'danger', rejected: 'danger', failed: 'danger', no_documents_found: 'danger',
    needs_review: 'warning', close_miss: 'warning', data_mismatch: 'warning', low_confidence: 'warning', documents_incomplete: 'warning',
    stopped: 'warning', no_link: 'warning', needs_review_criterion: 'warning',
    // In-progress states are blue, never amber, so they can't be mistaken for Needs review.
    running: 'info', stopping: 'info', fetching: 'info',
  };
  const TAGS = new Set(['gov_tag', 'strong_exception', 'close_miss', 'data_mismatch', 'awaiting_resume', 'resume_unavailable']);
  const label = (s) => (s ? LABEL[s] || s.replace(/_/g, ' ') : 'Unknown');

  /* ---------- sample people ---------- */
  const NAMES = [
    'Priya Sharma', 'Rohan Iyer', 'Kavya Reddy', 'Mohammed Faizan', 'Sneha Kulkarni', 'Aarav Mehta', 'Ananya Das', 'Arjun Nair',
    'Pooja Yadav', 'Siddharth Rao', 'Meera Pillai', 'Vikram Singh Rathore', 'Fatima Sheikh', 'Karthik Subramanian', 'Neha Gupta',
    'Amit Kumar Jha', 'Divya Menon', 'Harpreet Kaur', 'Sandeep Patil', 'Ritika Joshi', 'Imran Qureshi', 'Lakshmi Narayanan',
    'Deepak Chauhan', 'Shruti Banerjee', 'Gaurav Mishra', 'Nandini Hegde', 'Abhishek Tiwari', 'Tanvi Desai', 'Manoj Bhatt',
    'Swati Agarwal', 'Rajesh Murugan', 'Pallavi Ghosh', 'Varun Saxena', 'Aisha Khan', 'Nikhil Bhosale', 'Ishaan Malhotra',
    'Rohit Deshmukh', 'Anjali Verma', 'Suresh Pillai', 'Bhavna Chauhan', 'Kunal Mehra', 'Sana Mirza', 'Vivek Ranjan', 'Preeti Saini',
    'Arvind Kumar', 'Megha Kapoor', 'Yash Thakur', 'Ruchi Pandey', 'Naveen Reddy', 'Jyoti Sinha', 'Farhan Ali', 'Komal Rawat',
    'Ajay Gowda', 'Sonal Jain', 'Tarun Bhatia', 'Rekha Iyer', 'Mihir Shah', 'Isha Chopra', 'Prakash Naik', 'Zoya Ahmed',
    'Chirag Patel', 'Sunita Bisht', 'Akash Dubey', 'Nisha Rana', 'Hemant Joshi', 'Bhavya Sood', 'Rakesh Yadav', 'Uma Krishnan',
    'Dev Arora', 'Simran Gill', 'Alok Tripathi', 'Kriti Bansal', 'Om Prakash Meena', 'Gayatri Rao', 'Sameer Kulkarni', 'Rupal Shah',
  ];
  const FEMALE = new Set(['Priya', 'Kavya', 'Sneha', 'Ananya', 'Pooja', 'Meera', 'Fatima', 'Neha', 'Divya', 'Harpreet', 'Ritika', 'Lakshmi',
    'Shruti', 'Nandini', 'Tanvi', 'Swati', 'Pallavi', 'Aisha', 'Anjali', 'Bhavna', 'Sana', 'Preeti', 'Megha', 'Ruchi', 'Jyoti', 'Komal',
    'Sonal', 'Rekha', 'Isha', 'Zoya', 'Sunita', 'Nisha', 'Bhavya', 'Uma', 'Simran', 'Kriti', 'Gayatri', 'Rupal']);
  const CATS = ['UR', 'UR', 'UR', 'OBC', 'OBC', 'SC', 'ST', 'EWS'];
  const RAW_CAT = { UR: ['General', 'UR', 'GEN'], OBC: ['OBC-NCL', 'OBC'], SC: ['SC'], ST: ['ST'], EWS: ['EWS'] };
  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  /* ---------- per-post sample-data recipes ---------- */
  const GEN = {
    it: {
      prefix: 'APG-2026-',
      okQuals: ['B.Tech (Computer Science), 2019', 'B.E. (Information Technology), 2020', 'MCA, 2021', 'B.Tech (IT), 2018', 'B.E. (Computer Engineering), 2017'],
      badQuals: ['B.Sc. (Physics), 2020', 'B.Com, 2019', 'Diploma in Computer Applications, 2021', 'B.Tech (Mechanical), 2018'],
      gov: [['Project Engineer', 'C-DAC Pune'], ['Scientist-B (contract)', 'NIC Bhubaneswar'], ['Software Developer', 'State e-Governance Society, Odisha'], ['Programmer', 'District e-Governance Society, Nashik']],
      govIrrelevant: [['Clerk', 'Indian Railways'], ['Data entry operator', 'Municipal Corporation of Pune']],
      private: [['Software Engineer', 'Infosys'], ['Associate Developer', 'TCS'], ['Backend Developer', 'Zoho'], ['Software Developer', 'a Pune fintech start-up'], ['Web Developer', 'Wipro']],
      related: { Python: 'MATLAB', Java: 'C#', SQL: 'MS Access', 'Web development': 'WordPress', 'Linux administration': 'Windows Server' },
      certs: [['CompTIA Security+', 'CompTIA', '2023', true], ['Certified Ethical Hacker (CEH)', 'EC-Council', '2022', true], ['AWS Certified Cloud Practitioner', 'Amazon Web Services', '2023', false], ['Oracle Certified Associate, Java SE 8', 'Oracle', '2021', false], ['Python for Everybody', 'Coursera', '2020', false]],
      otherHit: 'The CV lists CompTIA Security+ (2023), an information security certification.',
      otherMiss: 'No information security certification is mentioned in the CV.',
      evidence: ['Built a grievance-tracking portal in Django used by 12 district offices.', 'Led a team of three to migrate the payroll module to PostgreSQL.', 'Presented the project at the state IT review meeting.', 'Wrote the user manual and trained 40 field staff.'],
    },
    data: {
      prefix: 'DA-2026-',
      okQuals: ['B.Sc. (Statistics), 2018', 'B.A. (Economics), 2017', 'B.Sc. (Mathematics), 2019', 'B.Tech (Computer Science), 2016'],
      badQuals: ['B.A. (History), 2018', 'B.Com, 2017', 'Diploma in Office Management, 2019'],
      gov: [['MIS Consultant', 'State Rural Livelihood Mission'], ['Data Analyst', 'NITI Aayog (contract)'], ['Statistical Assistant', 'Directorate of Economics & Statistics, Kerala']],
      govIrrelevant: [['Office assistant', 'Collectorate, Indore']],
      private: [['Business Analyst', 'Genpact'], ['MIS Executive', 'HDFC Bank'], ['Data Analyst', 'Mu Sigma'], ['Research Associate', 'a Delhi policy think tank']],
      related: { 'Advanced Excel': 'Google Sheets', SQL: 'MS Access', 'Power BI': 'Tableau', Python: 'SPSS', R: 'Stata' },
      certs: [['Microsoft Certified: Power BI Data Analyst Associate', 'Microsoft', '2023', false], ['Google Data Analytics Certificate', 'Google', '2022', false], ['Tableau Desktop Specialist', 'Tableau', '2021', false]],
      otherHit: 'Worked on the PFMS dashboard for the State Rural Livelihood Mission.',
      otherMiss: 'No government MIS or dashboard work is mentioned.',
      evidence: ['Built the monthly MIS dashboard used by the district collector.', 'Automated 14 Excel reports with Power Query.', 'Presented findings to the state steering committee.', 'Trained block staff on data entry standards.'],
    },
    civil: {
      prefix: 'JEC-2026-',
      okQuals: ['Diploma in Civil Engineering, 2020', 'B.E. (Civil), 2019', 'B.Tech (Civil Engineering), 2021'],
      badQuals: ['Diploma in Mechanical Engineering, 2020', 'B.Sc. (Chemistry), 2019'],
      gov: [['Site Engineer (contract)', 'PWD Maharashtra'], ['Junior Engineer (outsourced)', 'Rural Engineering Service, UP']],
      govIrrelevant: [['Clerk', 'Tehsil office, Nagpur']],
      private: [['Site Engineer', 'L&T Construction'], ['Quantity Surveyor', 'Shapoorji Pallonji'], ['Junior Engineer', 'a Pune builder']],
      related: { AutoCAD: 'Revit', 'Quantity estimation': 'Rate analysis', 'MS Project': 'Primavera' },
      certs: [['AutoCAD Certified User', 'Autodesk', '2021', false]],
      otherHit: 'Mentions training on the CPWD Works Manual 2022.', otherMiss: 'No mention of the CPWD Works Manual.',
      evidence: ['Supervised a 2 km rural road under PMGSY.', 'Prepared bills of quantities for 6 school buildings.', 'Coordinated with contractors and the tehsil office.', 'Wrote weekly progress reports for the executive engineer.'],
    },
    accounts: {
      prefix: 'ACA-2026-',
      okQuals: ['B.Com, 2019', 'B.Com (Hons.), 2020', 'M.Com, 2021'],
      badQuals: ['B.A. (English), 2019', 'B.Sc. (Biology), 2020'],
      gov: [['Accounts Assistant (contract)', 'Zilla Parishad, Pune'], ['Junior Accountant', 'Municipal Corporation of Indore']],
      govIrrelevant: [['Peon', 'Block Development Office']],
      private: [['Accounts Executive', 'a CA firm in Jaipur'], ['Billing Associate', 'Reliance Retail']],
      related: { Tally: 'Busy', 'GST returns': 'TDS returns', 'MS Excel': 'Google Sheets' },
      certs: [['Tally Prime Certified Professional', 'Tally Education', '2022', false]],
      otherHit: 'Has used PFMS for scheme payments at the Zilla Parishad.', otherMiss: 'No mention of PFMS.',
      evidence: ['Reconciled 3,000 vouchers a month for the Zilla Parishad.', 'Owned the month-end close for two branches.', 'Explained audit observations to the finance committee.', 'Trained two juniors on Tally.'],
    },
  };

  /* ---------- posts ---------- */
  function crit(id, type, description, is_essential, extra) {
    return Object.assign({ id, type, description, is_essential, required_match_percentage: null, skill_items: null, related_mark: null }, extra || {});
  }
  const DEFAULT_COMPS = () => [
    { key: 'projects', name: 'Projects & practical work', weight: 15 },
    { key: 'leadership', name: 'Leadership & ownership', weight: 15 },
    { key: 'communication', name: 'Communication', weight: 15 },
  ];
  function profile(o) {
    return Object.assign({
      experience_tolerance_years: 1, exception_skills_threshold: 80, weight_skills: 40, weight_desirable: 15,
      competencies: DEFAULT_COMPS(), rank_by_suitability: true, close_miss_skills_min: 70,
      candidates: [], runs: [], uploadMode: 'roster', uploadSummary: null, criteriaEditedAt: null, criteriaConfirmed: false,
    }, o);
  }

  function seedProfiles() {
    return [
      profile({
        id: 'p1', gen: 'it', title: 'Assistant Programmer', method_of_recruitment: 'Direct recruitment', pay_scale: 'Pay Level 6 (₹35,400–1,12,400)',
        base_age_min: 21, base_age_max: 30, cutoff: '01 Jan 2026',
        age_relaxation_rules: [{ category: 'OBC', years: 3 }, { category: 'SC', years: 5 }, { category: 'ST', years: 5 }],
        criteria: [
          crit('c11', 'age', 'Age between 21 and 30 years as on 01-01-2026. Relaxation as per Government of India rules.', true),
          crit('c12', 'education', 'B.E./B.Tech in Computer Science or Information Technology, or MCA, from a recognised university.', true),
          crit('c13', 'experience', 'Minimum 2 years of experience in software development or maintenance of IT systems.', true),
          crit('c14', 'skill', 'Proficiency in Python, Java and SQL; working knowledge of web development and Linux administration.', false,
            { skill_items: [{ name: 'Python', weight: 1 }, { name: 'Java', weight: 1 }, { name: 'SQL', weight: 1 }, { name: 'Web development', weight: 0.5 }, { name: 'Linux administration', weight: 0.5 }], related_mark: 0.5 }),
          crit('c15', 'other', 'Certification in information security (e.g. CEH or CompTIA Security+) is desirable.', false),
        ],
        uploadMode: 'roster_resumes',
      }),
      profile({
        id: 'p2', gen: 'data', title: 'Data Analyst', method_of_recruitment: 'Contract (3 years, extendable)', pay_scale: 'Consolidated ₹60,000 per month',
        base_age_min: 21, base_age_max: 35, cutoff: '01 Oct 2026', experience_tolerance_years: 0.5,
        age_relaxation_rules: [{ category: 'OBC', years: 3 }, { category: 'SC', years: 5 }, { category: 'ST', years: 5 }],
        criteria: [
          crit('c21', 'age', 'Age between 21 and 35 years as on 01-10-2026.', true),
          crit('c22', 'education', "Bachelor's degree in Statistics, Mathematics, Economics or Computer Science.", true),
          crit('c23', 'experience', 'Minimum 3 years of experience in data analysis or MIS reporting.', true),
          crit('c24', 'skill', 'Advanced Excel, SQL and Power BI; Python or R for analysis.', false,
            { skill_items: [{ name: 'Advanced Excel', weight: 1 }, { name: 'SQL', weight: 1 }, { name: 'Power BI', weight: 1 }, { name: 'Python', weight: 0.5 }, { name: 'R', weight: 0.5 }], related_mark: 0.2 }),
          crit('c25', 'other', 'Experience with government MIS or dashboards such as PFMS is desirable.', false),
        ],
        uploadMode: 'roster', criteriaEditedAt: '19 Nov 2026, 10:12',
      }),
      profile({
        id: 'p3', gen: 'civil', title: 'Junior Engineer (Civil)', method_of_recruitment: 'Direct recruitment', pay_scale: 'Pay Level 6 (₹35,400–1,12,400)',
        base_age_min: 18, base_age_max: 30, cutoff: '01 Jan 2026',
        age_relaxation_rules: [{ category: 'OBC', years: 3 }, { category: 'SC', years: 5 }, { category: 'ST', years: 5 }, { category: 'PwBD', years: 10 }],
        criteria: [
          crit('c31', 'age', 'Age between 18 and 30 years as on 01-01-2026.', true),
          crit('c32', 'education', 'Diploma or B.E./B.Tech in Civil Engineering from a recognised institute.', true),
          crit('c33', 'experience', 'Minimum 1 year of site experience in civil construction.', true),
          crit('c34', 'skill', 'AutoCAD, quantity estimation and MS Project.', false,
            { skill_items: [{ name: 'AutoCAD', weight: 1 }, { name: 'Quantity estimation', weight: 1 }, { name: 'MS Project', weight: 0.5 }], related_mark: 0.5 }),
          crit('c35', 'other', 'Knowledge of the CPWD Works Manual is desirable.', false),
        ],
      }),
      profile({
        id: 'p4', gen: 'accounts', title: 'Accounts Assistant', method_of_recruitment: 'Deputation or direct recruitment', pay_scale: 'Pay Level 5 (₹29,200–92,100)',
        base_age_min: 18, base_age_max: 30, cutoff: '01 Jan 2026',
        age_relaxation_rules: [{ category: 'OBC', years: 3 }, { category: 'SC', years: 5 }],
        criteria: [
          crit('c41', 'age', 'Age between 18 and 30 years as on 01-01-2026.', true),
          crit('c42', 'education', 'B.Com from a recognised university.', true),
          crit('c43', 'experience', 'Minimum 1 year in accounts or audit.', true),
          crit('c44', 'skill', 'Tally, GST returns and MS Excel.', false,
            { skill_items: [{ name: 'Tally', weight: 1 }, { name: 'GST returns', weight: 1 }, { name: 'MS Excel', weight: 0.5 }], related_mark: 0.5 }),
          crit('c45', 'other', 'Working knowledge of PFMS is desirable.', false),
        ],
      }),
    ];
  }

  /* ---------- candidates ---------- */
  const slug = (n) => n.replace(/[^A-Za-z]+/g, '_').replace(/^_|_$/g, '');
  const fmtExp = (m) => { const y = Math.floor(m / 12), r = m % 12; return `${y} year${y === 1 ? '' : 's'}${r ? ` ${r} month${r === 1 ? '' : 's'}` : ''}`; };

  function makeCandidate(p, i, mode, seed) {
    const g = GEN[p.gen];
    const r = rng(seed + i * 7919);
    const name = NAMES[(i + seed) % NAMES.length];
    const first = name.split(' ')[0];
    const cat = pick(r, CATS);
    // Profile of the person: mostly in range, some deliberately out, so every outcome appears.
    const roll = r();
    const age = roll < 0.1 ? p.base_age_max + 2 + Math.floor(r() * 4) + (cat === 'SC' || cat === 'ST' ? 5 : cat === 'OBC' ? 3 : 0) : p.base_age_min + 1 + Math.floor(r() * (p.base_age_max - p.base_age_min - 1));
    const qualOk = r() > 0.2;
    const minYears = (p.criteria.find((c) => c.type === 'experience') || {}).description ? parseYears(p.criteria.find((c) => c.type === 'experience').description) : 2;
    const expRoll = r();
    const expMonths = expRoll < 0.18 ? Math.max(4, Math.round(minYears * 12 - 6 - r() * 14)) : expRoll < 0.3 ? Math.round(minYears * 12 - 2 - r() * 8) : Math.round(minYears * 12 + 2 + r() * 40);
    const by = 2026 - age, bm = Math.floor(r() * 12), bd = 1 + Math.floor(r() * 27);
    const dob = `${by}-${String(bm + 1).padStart(2, '0')}-${String(bd).padStart(2, '0')}`;
    // Skills: a level per JD skill.
    const skillLevels = {};
    const skillItems = (p.criteria.find((c) => c.type === 'skill') || {}).skill_items || [];
    const strength = r();
    skillItems.forEach((s) => {
      const x = r() * 0.6 + strength * 0.5;
      skillLevels[s.name] = x > 0.55 ? 'same' : x > 0.32 ? 'related' : 'none';
    });
    // Work history.
    const jobs = [];
    let left = expMonths;
    const hasGov = r() < 0.3;
    if (hasGov && left > 6) { const [d, o] = pick(r, g.gov); const m = Math.min(left, 12 + Math.floor(r() * 24)); jobs.push({ designation: d, organisation: o, months: m, is_government: true, role_relevant: true, reason: `${o} is a government body, and the role is relevant to this post.` }); left -= m; }
    if (left > 0) { const [d, o] = pick(r, g.private); jobs.push({ designation: d, organisation: o, months: left, is_government: false, role_relevant: true, reason: 'Private employer, so it does not count as government experience.' }); }
    if (r() < 0.2) { const [d, o] = pick(r, g.govIrrelevant); jobs.push({ designation: d, organisation: o, months: 8, is_government: true, role_relevant: false, reason: 'Government employer, but the role is not relevant to this post.', notCounted: true }); }
    let end = 2026 * 12 + 9;
    jobs.forEach((j) => { const start = end - j.months; j.period = `${MONTHS[start % 12]} ${Math.floor(start / 12)} – ${end === 2026 * 12 + 9 ? 'Present' : `${MONTHS[end % 12]} ${Math.floor(end / 12)}`}`; end = start - 1; });
    const certCount = Math.floor(r() * 3);
    const certs = [];
    for (let k = 0; k < certCount; k++) { const c = g.certs[(i + k) % g.certs.length]; if (!certs.some((x) => x.name === c[0])) certs.push({ name: c[0], issuer: c[1], year: c[2], is_cyber_security: c[3] }); }
    const otherHit = r() < 0.4 || certs.some((c) => c.is_cyber_security);
    const comp = () => 2 + Math.floor(r() * 4);
    const id = `${g.prefix}${String(101 + i).padStart(4, '0')}`;
    const dobMismatch = mode !== 'resumes' && r() < 0.06;
    const noLink = mode === 'roster' && r() < 0.06;
    return {
      id: `${p.id}-${i}-${seed}`, external_id: id, name, email: `${slug(name).toLowerCase().replace(/_/g, '.')}${i % 3 ? '' : i}@gmail.com`,
      phone: `+91 9${String(Math.floor(r() * 1e9)).padStart(9, '0')}`, dob, gender: FEMALE.has(first) ? 'Female' : 'Male',
      normalized_category: cat, raw_category: pick(r, RAW_CAT[cat]),
      age, qual: qualOk ? pick(r, g.okQuals) : pick(r, g.badQuals), qualOk, expMonths, skillLevels, jobs, certs, otherHit,
      compScores: { projects: comp(), leadership: comp(), communication: comp() }, compSeed: i,
      dobMismatch, mode,
      ingestion_status: mode === 'roster' ? 'documents_complete' : 'documents_complete',
      resume_fetch_status: mode === 'roster' ? (noLink ? 'no_link' : 'pending') : null, resume_fetch_error: null,
      documents: mode === 'roster' ? [] : [{ id: 'd1', original_filename: `${slug(name)}_resume.pdf` }].concat(r() < 0.5 ? [{ id: 'd2', original_filename: `Experience_letter_${slug(jobs[0] ? jobs[0].organisation.split(',')[0] : 'employer')}.pdf` }] : []),
      status: 'not_evaluated', computed_status: null, status_overridden: false, overridden_at: null, override_reason: null,
      review_tag: null, review_note: null, gov_tag: false, suitability_score: null, skill_match_percentage: null,
      cv_certifications: null, competency_scores: null, evaluations: [], resume_consistency: null, gov_experience: null,
      last_screening_run_id: null, results_outdated: null, rosterRow: i,
    };
  }

  function parseYears(text) { const m = /(\d+(?:\.\d+)?)\s*years?/i.exec(text || ''); return m ? Number(m[1]) : 2; }

  /* ---------- the screening rules the mockup plays back ---------- */
  function relaxFor(p, cat) { const rule = p.age_relaxation_rules.find((x) => x.category === cat); return rule ? rule.years : 0; }
  function itemsOf(p) { return ((p.criteria.find((c) => c.type === 'skill') || {}).skill_items) || []; }

  function skillMarks(c, p, crit) {
    const g = GEN[p.gen];
    const rel = crit.related_mark == null ? 0.5 : crit.related_mark;
    return (crit.skill_items || []).map((s) => {
      let level = c.skillLevels[s.name];
      if (!level) level = ['same', 'related', 'none'][hash(c.id + s.name) % 3];
      const mark = level === 'same' ? 1 : level === 'related' ? rel : 0;
      const resumeKnown = c.mode !== 'roster' || c.resume_fetch_status === 'fetched';
      return {
        skill: s.name, weight: s.weight, level, mark, points: Math.round(mark * s.weight * 100) / 100,
        candidate_skill: level === 'same' ? s.name : level === 'related' ? (g.related[s.name] || `a tool similar to ${s.name}`) : null,
        source: level === 'none' ? null : resumeKnown ? (hash(c.id + s.name + 'src') % 3 === 0 ? 'both' : 'resume') : 'sheet',
        reason: level === 'related' ? `${g.related[s.name] || 'A similar tool'} is close to ${s.name}, so it earns the related mark.` : level === 'none' ? `${s.name} is not mentioned in the sheet or resume.` : null,
      };
    });
  }
  function pctOf(marks) {
    const scored = marks.filter((m) => m.weight > 0);
    const outOf = scored.reduce((a, m) => a + m.weight, 0);
    if (!outOf) return null;
    return Math.round((100 * scored.reduce((a, m) => a + m.points, 0)) / outOf);
  }

  function evaluate(c, p) {
    const evals = [];
    let mustFail = false, needReview = false, expNear = null;
    const resumeDoc = c.documents[0] ? c.documents[0].original_filename : null;
    const cite = (page) => (resumeDoc ? { citation_document: resumeDoc, citation_page: page } : { citation_document: null, citation_page: null });
    let marks = [];
    let skillsPct = null;
    const desirable = [];
    p.criteria.forEach((cr) => {
      let result = 'pass', reasoning = '', match = null, ci = cite(1);
      if (cr.type === 'age') {
        const hi = p.base_age_max + relaxFor(p, c.normalized_category);
        const ok = c.age >= p.base_age_min && c.age <= hi;
        result = ok ? 'pass' : 'fail';
        reasoning = `Date of birth ${fmtDate(c.dob)} gives an age of ${c.age} on ${p.cutoff}. The limit for the ${c.normalized_category} category is ${p.base_age_min}–${hi}${relaxFor(p, c.normalized_category) ? ` (${relaxFor(p, c.normalized_category)} years' relaxation)` : ''}.`;
        if (c.dobMismatch) { result = 'needs_review'; reasoning += ' The resume gives a different date of birth, so this needs a manual check.'; }
        if (c.mode === 'roster') ci = { citation_document: null, citation_page: null };
      } else if (cr.type === 'education') {
        result = c.qualOk ? 'pass' : 'fail';
        reasoning = c.qualOk ? `${c.qual} matches the required qualification.` : `${c.qual} is not one of the accepted qualifications for this post.`;
      } else if (cr.type === 'experience') {
        const need = parseYears(cr.description) * 12;
        const tol = p.experience_tolerance_years * 12;
        match = Math.min(100, Math.round((100 * c.expMonths) / need));
        const counted = c.jobs.filter((j) => j.role_relevant && !j.notCounted).map((j) => `${j.designation}, ${j.organisation}`).join('; ');
        if (c.expMonths >= need) { result = 'pass'; reasoning = `${fmtExp(c.expMonths)} of relevant experience (${counted}). The requirement is ${fmtExp(need)}.`; }
        else if (need - c.expMonths <= tol) { result = 'needs_review'; expNear = need - c.expMonths; reasoning = `${fmtExp(c.expMonths)} of relevant experience, ${expNear} month${expNear === 1 ? '' : 's'} short of ${fmtExp(need)}. That is inside the ${p.experience_tolerance_years}-year tolerance, so it goes to manual review instead of rejection.`; }
        else { result = 'fail'; reasoning = `${fmtExp(c.expMonths)} of relevant experience against the ${fmtExp(need)} required. The gap is more than the ${p.experience_tolerance_years}-year tolerance.`; }
        ci = cite(c.documents[1] ? 1 : 2);
        if (c.documents[1]) ci = { citation_document: c.documents[1].original_filename, citation_page: 1 };
      } else if (cr.type === 'skill') {
        marks = skillMarks(c, p, cr);
        skillsPct = pctOf(marks);
        match = skillsPct;
        const same = marks.filter((m) => m.level === 'same' && m.weight > 0).map((m) => m.skill);
        const relm = marks.filter((m) => m.level === 'related' && m.weight > 0).map((m) => `${m.candidate_skill} for ${m.skill}`);
        reasoning = `${same.length ? `${same.join(', ')} found in the ${c.mode === 'roster' && c.resume_fetch_status !== 'fetched' ? 'sheet' : 'resume'}.` : 'None of the listed skills found.'}${relm.length ? ` Related only: ${relm.join(', ')}.` : ''} Skills match ${skillsPct}%.`;
        if (cr.is_essential && cr.required_match_percentage != null) result = skillsPct >= cr.required_match_percentage ? 'pass' : 'fail';
        else result = skillsPct >= 70 ? 'pass' : skillsPct >= 40 ? 'needs_review' : 'fail';
      } else {
        const hit = cr.id.length && (p.criteria.indexOf(cr) === p.criteria.length - 1 ? c.otherHit : hash(c.id + cr.id) % 3 !== 0);
        result = hit ? 'pass' : 'fail';
        const g = GEN[p.gen];
        reasoning = p.criteria.indexOf(cr) === p.criteria.length - 1 ? (hit ? g.otherHit : g.otherMiss) : hit ? 'The resume shows this.' : 'Not shown in the sheet or resume.';
      }
      if (cr.is_essential && result === 'fail') mustFail = true;
      if (cr.is_essential && result === 'needs_review') needReview = true;
      if (!cr.is_essential && (cr.type === 'education' || cr.type === 'other')) desirable.push(result === 'pass' ? 100 : result === 'needs_review' ? 50 : 0);
      evals.push(Object.assign({ criterion_id: cr.id, criterion_type: cr.type, criterion_description: cr.description, is_essential: cr.is_essential, result, reasoning, match_percentage: match, skill_marks: cr.type === 'skill' ? marks : null }, ci));
    });

    let status = mustFail ? 'not_eligible' : needReview ? 'needs_review' : 'eligible';
    let tag = null, note = null;
    if (!mustFail && c.dobMismatch) { status = 'needs_review'; tag = 'data_mismatch'; note = 'The sheet and the resume give different dates of birth.'; }
    else if (!mustFail && expNear != null) {
      if (c.mode === 'roster' && c.resume_fetch_status !== 'fetched') { tag = 'awaiting_resume'; note = `Short of the experience requirement by ${expNear} months on the sheet alone. Fetch the resume to confirm.`; }
      else if ((skillsPct || 0) >= p.exception_skills_threshold) { tag = 'strong_exception'; note = `${expNear} months short of the experience requirement, inside the tolerance, with a ${skillsPct}% skills match.`; }
    }
    if (status !== 'not_eligible' && c.resume_fetch_status === 'failed') { status = 'needs_review'; tag = 'resume_unavailable'; note = 'The resume link could not be opened, so experience and skills come from the sheet only.'; }
    if (status === 'not_eligible' && p.close_miss_skills_min != null && (skillsPct || 0) >= p.close_miss_skills_min) { tag = 'close_miss'; note = `Not eligible, but the skills match is ${skillsPct}%.`; }

    const resumeKnown = c.mode !== 'roster' || c.resume_fetch_status === 'fetched';
    const govJobs = c.jobs.map((j) => ({ designation: j.designation, organisation: j.organisation, period: j.period, is_government: j.is_government, role_relevant: j.role_relevant && !j.notCounted, reason: j.reason }));
    const comps = status === 'not_eligible' ? null : p.competencies.map((comp, k) => {
      const key = comp.key || comp.name;
      const s = c.compScores[key] || 1 + (hash(c.id + key) % 5);
      const g = GEN[p.gen];
      return { key, name: comp.name, score: s, reason: s >= 4 ? 'Clear, specific evidence in the resume.' : s >= 3 ? 'Some evidence, without much detail.' : 'Little evidence in the resume.', evidence: s >= 3 ? g.evidence[(k + c.compSeed) % g.evidence.length] : null, document: s >= 3 && resumeDoc ? resumeDoc : null, page: s >= 3 ? 1 + (k % 2) : null };
    });

    return {
      computed_status: status, review_tag: tag, review_note: note,
      gov_tag: govJobs.some((j) => j.is_government && j.role_relevant),
      skill_match_percentage: skillsPct, evaluations: evals, desirable,
      cv_certifications: resumeKnown ? c.certs.slice() : null,
      competency_scores: comps,
      gov_experience: { jobs: govJobs },
      resume_consistency: c.mode === 'resumes' || !resumeKnown ? null : {
        overall: c.dobMismatch ? 'inconsistent' : 'consistent',
        checks: [
          { item: 'Total relevant experience', roster: fmtExp(Math.round(c.expMonths / 12) * 12), resume: fmtExp(c.expMonths), verdict: 'consistent', note: null },
          { item: 'Highest qualification', roster: c.qual.split(',')[0], resume: c.qual, verdict: 'consistent', note: null },
          { item: 'Date of birth', roster: fmtDate(c.dob), resume: c.dobMismatch ? fmtDate(`${Number(c.dob.slice(0, 4)) - 2}${c.dob.slice(4)}`) : fmtDate(c.dob), verdict: c.dobMismatch ? 'inconsistent' : 'consistent', note: c.dobMismatch ? 'Two years apart. Check the Class 10 certificate.' : null },
        ],
      },
    };
  }

  /** Suitability score: weighted sections, scaled over the sections that could be scored (CompetencyProfileCard rules). */
  function sections(c, p) {
    const out = [
      { key: 'skills', label: 'Technical skills', value: c.skill_match_percentage, weight: p.weight_skills },
      { key: 'desirable', label: 'Desirable items', value: c._desirable && c._desirable.length ? c._desirable.reduce((a, b) => a + b, 0) / c._desirable.length : null, weight: p.weight_desirable },
    ];
    const scores = new Map((c.competency_scores || []).map((s) => [s.key, s]));
    p.competencies.forEach((comp) => {
      const s = scores.get(comp.key || comp.name);
      out.push({ key: comp.key || comp.name, label: comp.name, value: s ? s.score * 20 : null, weight: comp.weight, detail: s ? `${s.score} / 5 — ${s.reason}` : null, evidence: s && s.evidence, source: s && s.document ? `${s.document}, p. ${s.page}` : null });
    });
    return out.filter((s) => s.weight > 0);
  }
  function suitability(c, p) {
    const sec = sections(c, p).filter((s) => s.value != null);
    const w = sec.reduce((a, s) => a + s.weight, 0);
    return w ? Math.round(sec.reduce((a, s) => a + s.value * s.weight, 0) / w) : null;
  }

  function applyEvaluation(c, p) {
    const e = evaluate(c, p);
    c.computed_status = e.computed_status;
    if (!c.status_overridden) c.status = e.computed_status;
    c.review_tag = e.review_tag; c.review_note = e.review_note; c.gov_tag = e.gov_tag;
    c.skill_match_percentage = e.skill_match_percentage; c.evaluations = e.evaluations; c._desirable = e.desirable;
    c.cv_certifications = e.cv_certifications; c.competency_scores = e.competency_scores;
    c.gov_experience = e.gov_experience; c.resume_consistency = e.resume_consistency;
    c.suitability_score = suitability(c, p);
    c.results_outdated = false;
  }
  /** Settings and weight changes apply to existing results straight away (no re-screen needed). */
  function reapply(p) {
    p.candidates.forEach((c) => {
      if (c.status === 'not_evaluated' && !c.computed_status) return;
      const outdated = c.results_outdated;
      applyEvaluation(c, p);
      c.results_outdated = outdated;
    });
  }

  /* ---------- ranking (lib/ranking.ts) ---------- */
  const GROUP_ORDER = { eligible: 0, eligible_with_exception: 1, needs_review: 2, not_eligible: 3, not_evaluated: 4 };
  const resultGroup = (c) => (c.status === 'needs_review' && c.review_tag === 'strong_exception' ? 'eligible_with_exception' : c.status);
  function rankCandidates(list) {
    const key = (c) => [GROUP_ORDER[resultGroup(c)] ?? 9, -(c.suitability_score ?? -1), -(c.skill_match_percentage ?? -1)];
    return list.map((c, i) => [c, i]).sort((a, b) => {
      const ka = key(a[0]), kb = key(b[0]);
      for (let k = 0; k < ka.length; k++) if (ka[k] !== kb[k]) return ka[k] - kb[k];
      return a[1] - b[1];
    }).map((x) => x[0]);
  }

  function fmtDate(iso) { if (!iso) return '—'; const [y, m, d] = iso.split('-').map(Number); return `${d} ${MONTHS[m - 1]} ${y}`; }

  /* ---------- seed state ---------- */
  function seed() {
    const profiles = seedProfiles();
    const p1 = profiles[0], p2 = profiles[1];
    // Assistant Programmer: roster + resumes ZIP uploaded, nobody screened yet (the live screening demo).
    p1.criteriaConfirmed = true; p2.criteriaConfirmed = true;
    p1.candidates = Array.from({ length: 36 }, (_, i) => makeCandidate(p1, i, 'roster_resumes', 11));
    p1.uploadSummary = { mode: 'roster_resumes', total: 36, replaced: 0, complete: 36, incomplete: 0, missing: 0, resumesMatched: 36, unmatchedFiles: ['CV_final(1).pdf'] };
    // Data Analyst: roster with resume links. A full screening on 18 Nov, the criteria were edited on 19 Nov,
    // and the re-screen on 20 Nov was stopped after 32 of 40, so 8 results are outdated.
    p2.candidates = Array.from({ length: 40 }, (_, i) => makeCandidate(p2, i, 'roster', 23));
    p2.uploadSummary = { mode: 'roster', total: 40, replaced: 0, complete: 40, incomplete: 0, missing: 0, resumesMatched: null, unmatchedFiles: [] };
    const runA = { id: 'r2a', started_at: '18 Nov 2026, 15:27', status: 'completed', total_candidates: 40, processed_count: 40, failed_count: 0, remaining_candidates: 0 };
    const runB = { id: 'r2b', started_at: '20 Nov 2026, 11:02', status: 'stopped', total_candidates: 40, processed_count: 32, failed_count: 0, remaining_candidates: 8 };
    p2.runs = [runB, runA];
    p2.candidates.forEach((c, i) => {
      applyEvaluation(c, p2);
      if (i < 32) { c.last_screening_run_id = 'r2b'; c.results_outdated = false; }
      else { c.last_screening_run_id = 'r2a'; c.results_outdated = true; }
    });
    // A few shortlisted candidates already had their resume fetched.
    p2.candidates.filter((c) => c.status !== 'not_eligible' && c.resume_fetch_status === 'pending').slice(0, 9).forEach((c) => { c.resume_fetch_status = 'fetched'; c.documents = [{ id: 'd1', original_filename: `${slug(c.name)}_resume.pdf` }]; const o = c.results_outdated; applyEvaluation(c, p2); c.results_outdated = o; });
    // One HR override, so the audit trail is visible.
    const ov = p2.candidates.find((c) => c.status === 'needs_review');
    if (ov) { ov.status_overridden = true; ov.status = 'eligible'; ov.overridden_at = '21 Nov 2026, 16:40'; ov.override_reason = 'Experience certificate checked by hand; meets the requirement.'; }
    return {
      profiles,
      templates: [
        { id: 't1', name: 'Google Form export', evidence_mode: 'declared_primary', description: 'Used by most departments' },
        { id: 't2', name: 'Department folders with certificates', evidence_mode: 'documents_primary', description: 'One ZIP folder per candidate' },
      ],
      jdCount: 0,
    };
  }

  window.MOCK = { seed, makeCandidate, applyEvaluation, reapply, evaluate, sections, suitability, rankCandidates, resultGroup, skillMarks, pctOf, parseYears, label, LABEL, TONE, TAGS, fmtDate, fmtExp, slug, rng, hash, GEN, crit, profile, DEFAULT_COMPS };
})();

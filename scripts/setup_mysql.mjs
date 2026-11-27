import mysql from 'mysql2/promise';
import fs from 'fs';
import path from 'path';

const DB_CONFIG = {
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  port: Number(process.env.DB_PORT) || 3306,
};

const DB_NAME = process.env.DB_NAME || 'dkm_penilaian';

async function setup() {
  console.log(`Connecting to MySQL at ${DB_CONFIG.host}:${DB_CONFIG.port}...`);
  const connection = await mysql.createConnection(DB_CONFIG);
  
  console.log(`Setting up database '${DB_NAME}' with exact DKM divisions and members...`);
  await connection.query(`CREATE DATABASE IF NOT EXISTS \`${DB_NAME}\` CHARACTER SET utf8 COLLATE utf8_unicode_ci;`);
  await connection.query(`USE \`${DB_NAME}\`;`);

  // Disable FK checks temporarily for clean rebuild
  await connection.query('SET FOREIGN_KEY_CHECKS = 0;');

  await connection.query('DROP TABLE IF EXISTS evaluation_scores;');
  await connection.query('DROP TABLE IF EXISTS evaluations;');
  await connection.query('DROP TABLE IF EXISTS criteria;');
  await connection.query('DROP TABLE IF EXISTS evaluation_periods;');
  await connection.query('DROP TABLE IF EXISTS members;');
  await connection.query('DROP TABLE IF EXISTS divisions;');

  console.log('Creating normalized relational tables...');

  // 1. DIVISIONS (11 Divisi Resmi Sesuai Web DKM)
  await connection.query(`
    CREATE TABLE divisions (
      id INT AUTO_INCREMENT PRIMARY KEY,
      code VARCHAR(50) NOT NULL UNIQUE,
      name VARCHAR(100) NOT NULL,
      description TEXT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8;
  `);

  // 2. MEMBERS (Anggota terelasi ke divisions.id)
  await connection.query(`
    CREATE TABLE members (
      id INT AUTO_INCREMENT PRIMARY KEY,
      division_id INT NOT NULL,
      name VARCHAR(150) NOT NULL,
      role VARCHAR(150) NOT NULL,
      avatar VARCHAR(255) DEFAULT '',
      instagram VARCHAR(100) DEFAULT '',
      is_leader BOOLEAN DEFAULT FALSE,
      status ENUM('active', 'inactive', 'alumni') DEFAULT 'active',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      CONSTRAINT fk_members_division 
        FOREIGN KEY (division_id) REFERENCES divisions(id) 
        ON UPDATE CASCADE ON DELETE RESTRICT,
      INDEX idx_division_id (division_id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8;
  `);

  // 3. EVALUATION_PERIODS
  await connection.query(`
    CREATE TABLE evaluation_periods (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(100) NOT NULL UNIQUE,
      is_active BOOLEAN DEFAULT TRUE,
      start_date DATE,
      end_date DATE,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8;
  `);

  // 4. CRITERIA
  await connection.query(`
    CREATE TABLE criteria (
      id INT AUTO_INCREMENT PRIMARY KEY,
      code VARCHAR(50) NOT NULL UNIQUE,
      name VARCHAR(100) NOT NULL,
      weight DECIMAL(4, 2) NOT NULL,
      description TEXT,
      icon VARCHAR(50) DEFAULT 'Star',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8;
  `);

  // 5. EVALUATIONS
  await connection.query(`
    CREATE TABLE evaluations (
      id VARCHAR(64) PRIMARY KEY,
      member_id INT NOT NULL,
      evaluator_id INT NULL,
      period_id INT NOT NULL,
      evaluator_name VARCHAR(150) DEFAULT 'Anonim',
      evaluator_role VARCHAR(150) DEFAULT 'Pengurus DKM',
      evaluator_type ENUM('LEADER', 'PEER', 'SELF') NOT NULL,
      weighted_score DECIMAL(5, 1) NOT NULL DEFAULT 0,
      strengths TEXT,
      improvements TEXT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      CONSTRAINT fk_evaluations_target_member 
        FOREIGN KEY (member_id) REFERENCES members(id) 
        ON DELETE CASCADE ON UPDATE CASCADE,
      CONSTRAINT fk_evaluations_evaluator_member 
        FOREIGN KEY (evaluator_id) REFERENCES members(id) 
        ON DELETE SET NULL ON UPDATE CASCADE,
      CONSTRAINT fk_evaluations_period 
        FOREIGN KEY (period_id) REFERENCES evaluation_periods(id) 
        ON UPDATE CASCADE ON DELETE RESTRICT,
      INDEX idx_member (member_id),
      INDEX idx_evaluator (evaluator_id),
      INDEX idx_period (period_id),
      INDEX idx_evaluator_type (evaluator_type)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8;
  `);

  // 6. EVALUATION_SCORES
  await connection.query(`
    CREATE TABLE evaluation_scores (
      id INT AUTO_INCREMENT PRIMARY KEY,
      evaluation_id VARCHAR(64) NOT NULL,
      criteria_id INT NOT NULL,
      score TINYINT NOT NULL DEFAULT 3,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      CONSTRAINT fk_scores_evaluation 
        FOREIGN KEY (evaluation_id) REFERENCES evaluations(id) 
        ON DELETE CASCADE ON UPDATE CASCADE,
      CONSTRAINT fk_scores_criteria 
        FOREIGN KEY (criteria_id) REFERENCES criteria(id) 
        ON DELETE CASCADE ON UPDATE CASCADE,
      UNIQUE KEY uk_eval_criteria (evaluation_id, criteria_id),
      INDEX idx_evaluation (evaluation_id),
      INDEX idx_criteria (criteria_id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8;
  `);

  await connection.query('SET FOREIGN_KEY_CHECKS = 1;');
  console.log('Tables and Foreign Keys created.');

  // ==========================================
  // SEED EXACT 11 DIVISIONS
  // ==========================================
  const divisions = [
    { id: 1, code: 'BPO', name: 'Badan Pengawas Organisasi DKM', description: 'Mengawasi dan mengevaluasi jalannya organisasi DKM agar tetap transparan, akuntabel, dan sesuai dengan visi, misi, serta aturan yang berlaku.' },
    { id: 2, code: 'KETUM_WAKETUM', name: 'Ketum & Waketum', description: 'Pemimpin organisasi yang bertanggung jawab mengarahkan kebijakan, mengelola operasional dan memastikan seluruh program berjalan selaras dengan visi dakwah kampus.' },
    { id: 3, code: 'SECRETARY', name: 'Secretary', description: 'Mengelola administrasi dan dokumentasi organisasi secara sistematis.' },
    { id: 4, code: 'FINANCE', name: 'Finance', description: 'Mengelola keuangan organisasi secara amanah, transparan, dan akuntabel.' },
    { id: 5, code: 'IDD', name: 'Islamic Development & Da\'wah', description: 'Pengembangan keislaman, kajian rutin, dan syiar dakwah kampus.' },
    { id: 6, code: 'PR', name: 'Public Relations', description: 'Membangun relasi eksternal, kehumasan, dan sinergi kemitraan dakwah.' },
    { id: 7, code: 'HRD', name: 'Human Resource', description: 'Pengembangan kapasitas sumber daya insani, kaderisasi, dan kekeluargaan pengurus.' },
    { id: 8, code: 'CREATIVE', name: 'Creative', description: 'Produksi visual kreatif, desain grafis, video dakwah, dan branding organisasi.' },
    { id: 9, code: 'DIGITECH', name: 'Digital Technology', description: 'Pengembangan sistem informasi, website, dan digitalisasi operasional DKM.' },
    { id: 10, code: 'SOSMED', name: 'Social Media Development', description: 'Pengelolaan kanal media sosial, publikasi konten dakwah, dan interaksi jamaah.' },
    { id: 11, code: 'CIKARANG', name: 'Koordinator Cikarang', description: 'Pengurus cabang dan koordinasi kegiatan dakwah di Kampus Cikarang.' }
  ];

  const divMapByName = {};
  for (const d of divisions) {
    await connection.query(
      `INSERT INTO divisions (id, code, name, description) VALUES (?, ?, ?, ?)`,
      [d.id, d.code, d.name, d.description]
    );
    divMapByName[d.name.toLowerCase().trim()] = d.id;
  }
  console.log(`Seeded ${divisions.length} exact divisions.`);

  // Seed Periods
  await connection.query(
    `INSERT INTO evaluation_periods (id, name, is_active, start_date, end_date) 
     VALUES (1, 'Tengah Periode 2026/2027', 1, '2026-09-01', '2026-11-30')`
  );

  // Seed Criteria
  const criteria = [
    { id: 1, code: 'discipline', name: 'Kedisiplinan & Presensi', weight: 0.20, desc: 'Kehadiran tepat waktu dalam rapat, piket masjid, kajian, dan kegiatan rutin.', icon: 'Clock' },
    { id: 2, code: 'execution', name: 'Eksekusi Amanah & Proker', weight: 0.25, desc: 'Kualitas hasil kerja, pemenuhan target program kerja, dan tanggung jawab amanah.', icon: 'CheckCircle2' },
    { id: 3, code: 'teamwork', name: 'Kerjasama Tim & Komunikasi', weight: 0.20, desc: 'Ukhuwah, sinergi lintas divisi, keterbukaan komunikasi, dan saling mendukung.', icon: 'Users' },
    { id: 4, code: 'initiative', name: 'Inisiatif & Problem Solving', weight: 0.15, desc: 'Kemampuan memberi ide solutif, proaktif bergerak tanpa menunggu komando.', icon: 'Lightbulb' },
    { id: 5, code: 'ethics', name: 'Adab & Etos Dakwah Islami', weight: 0.20, desc: 'Akhlaqul karimah, keteladanan ibadah, dan komitmen menjaga marwah DKM.', icon: 'HeartHandshake' }
  ];

  for (const c of criteria) {
    await connection.query(
      `INSERT INTO criteria (id, code, name, weight, description, icon) VALUES (?, ?, ?, ?, ?, ?)`,
      [c.id, c.code, c.name, c.weight, c.desc, c.icon]
    );
  }

  // Read the 100% exact members from data/members.json
  const membersPath = path.join(process.cwd(), 'data', 'members.json');
  const realMembers = JSON.parse(fs.readFileSync(membersPath, 'utf8'));
  console.log(`Seeding ${realMembers.length} real members with correct photo URLs & division_id...`);

  for (const m of realMembers) {
    const divId = divMapByName[m.division.toLowerCase().trim()] || 1;
    await connection.query(
      `INSERT INTO members (id, division_id, name, role, avatar, instagram, is_leader)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [m.id, divId, m.name, m.role, m.avatar, m.instagram || '', m.is_leader ? 1 : 0]
    );
  }
  console.log('56 Real members seeded into MySQL.');

  // Seed realistic sample evaluations for key members
  const sampleEvals = [
    {
      id: 'eval-1',
      member_id: 1, // Muhammad Syalky (BPO)
      evaluator_id: 3, // Azmi Fairuz Habibi
      period_id: 1,
      evaluator_name: 'Azmi Fairuz Habibi',
      evaluator_role: 'Ketua Umum DKM Paramadina',
      evaluator_type: 'LEADER',
      weighted_score: 100.0,
      scores: [5, 5, 5, 5, 5],
      strengths: 'Pengawasan dan evaluasi organisasi berjalan sangat objektif, transparan, dan terarah.',
      improvements: 'Pertahankan ukhuwah dan komunikasi intensif antar divisi.'
    },
    {
      id: 'eval-2',
      member_id: 2, // Nur'izzah Syakaromansyah (BPO)
      evaluator_id: 1, // Syalky
      period_id: 1,
      evaluator_name: 'Muhammad Syalky',
      evaluator_role: 'Badan Pengawas Organisasi',
      evaluator_type: 'PEER',
      weighted_score: 96.0,
      scores: [5, 5, 4, 5, 5],
      strengths: 'Ketelitian tinggi dalam memeriksa kelengkapan administrasi dan laporan pertanggungjawaban proker.',
      improvements: 'Tingkatkan frekuensi supervisi langsung ke acara lapangan.'
    },
    {
      id: 'eval-3',
      member_id: 3, // Azmi Fairuz Habibi (Ketum)
      evaluator_id: 1, // Syalky
      period_id: 1,
      evaluator_name: 'Muhammad Syalky',
      evaluator_role: 'Badan Pengawas Organisasi',
      evaluator_type: 'LEADER',
      weighted_score: 98.0,
      scores: [5, 5, 5, 5, 5],
      strengths: 'Kepemimpinan sangat amanah, merangkul seluruh divisi dan menjaga marwah DKM.',
      improvements: 'Perlu delegasi lebih banyak pada aspek teknis agar fokus ke arah strategis.'
    },
    {
      id: 'eval-4',
      member_id: 4, // Tsaqilah Azri (Waketum)
      evaluator_id: 3, // Azmi
      period_id: 1,
      evaluator_name: 'Azmi Fairuz Habibi',
      evaluator_role: 'Ketua Umum DKM Paramadina',
      evaluator_type: 'LEADER',
      weighted_score: 96.0,
      scores: [5, 5, 5, 4, 5],
      strengths: 'Eksekusi operasional dan koordinasi internal pengurus sangat rapi dan cekatan.',
      improvements: 'Jaga stamina dan kesehatan di tengah padatnya proker kampus.'
    },
    {
      id: 'eval-5',
      member_id: 5, // Farida Maimunah (Sekretaris I)
      evaluator_id: 3, // Azmi
      period_id: 1,
      evaluator_name: 'Azmi Fairuz Habibi',
      evaluator_role: 'Ketua Umum DKM Paramadina',
      evaluator_type: 'LEADER',
      weighted_score: 94.0,
      scores: [5, 5, 4, 4, 5],
      strengths: 'Arsip surat menyurat, proposal, dan notulensi rapat tertata sangat tertib.',
      improvements: 'Pastikan reminder agenda rapat dikirimkan H-2 sebelum hari H.'
    },
    {
      id: 'eval-6',
      member_id: 7, // Ahmad Maulana (Bendahara I)
      evaluator_id: 3, // Azmi
      period_id: 1,
      evaluator_name: 'Azmi Fairuz Habibi',
      evaluator_role: 'Ketua Umum DKM Paramadina',
      evaluator_type: 'LEADER',
      weighted_score: 96.0,
      scores: [5, 5, 5, 4, 5],
      strengths: 'Laporan arus kas masjid dan kepengurusan sangat transparan dan akuntabel.',
      improvements: 'Otomatisasi pencatatan infaq jamaah dengan e-wallet dan QRIS.'
    },
    {
      id: 'eval-7',
      member_id: 9, // Muhammad Rafiq Mizan (Kadiv IDD)
      evaluator_id: 3, // Azmi
      period_id: 1,
      evaluator_name: 'Azmi Fairuz Habibi',
      evaluator_role: 'Ketua Umum DKM Paramadina',
      evaluator_type: 'LEADER',
      weighted_score: 96.0,
      scores: [5, 5, 4, 5, 5],
      strengths: 'Kajian rutin dan program dakwah kampus berjalan istiqomah dan dirasakan manfaatnya.',
      improvements: 'Perluas jangkauan dakwah ke mahasiswa lintas fakultas.'
    },
    {
      id: 'eval-8',
      member_id: 28, // Ilham Saputra (Ketua Digital Technology)
      evaluator_id: 3, // Azmi
      period_id: 1,
      evaluator_name: 'Azmi Fairuz Habibi',
      evaluator_role: 'Ketua Umum DKM Paramadina',
      evaluator_type: 'LEADER',
      weighted_score: 98.0,
      scores: [5, 5, 5, 5, 5],
      strengths: 'Inovasi luar biasa dalam pengembangan web portal dan digitalisasi sistem DKM!',
      improvements: 'Adakan pelatihan tech untuk pengurus divisi lain.'
    }
  ];

  for (const se of sampleEvals) {
    await connection.query(
      `INSERT INTO evaluations 
       (id, member_id, evaluator_id, period_id, evaluator_name, evaluator_role, evaluator_type, weighted_score, strengths, improvements)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [se.id, se.member_id, se.evaluator_id, se.period_id, se.evaluator_name, se.evaluator_role, se.evaluator_type, se.weighted_score, se.strengths, se.improvements]
    );

    for (let i = 0; i < criteria.length; i++) {
      await connection.query(
        `INSERT INTO evaluation_scores (evaluation_id, criteria_id, score) VALUES (?, ?, ?)`,
        [se.id, criteria[i].id, se.scores[i]]
      );
    }
  }
  console.log(`Seeded ${sampleEvals.length} initial evaluations with 5-pilar scores.`);

  await connection.end();
  console.log('\n>>> EXACT DKM PARAMADINA STRUCTURE & PHOTOS SEEDED TO MYSQL! <<<');
}

setup().catch(err => {
  console.error('MySQL Setup Error:', err);
  process.exit(1);
});

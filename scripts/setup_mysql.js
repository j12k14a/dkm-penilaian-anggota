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
  console.log(`Connecting to MySQL at ${DB_CONFIG.host}:${DB_CONFIG.port} with user '${DB_CONFIG.user}'...`);
  
  // Connect without DB first to create it
  const connection = await mysql.createConnection(DB_CONFIG);
  
  console.log(`Creating database '${DB_NAME}' if it does not exist...`);
  await connection.query(`CREATE DATABASE IF NOT EXISTS \`${DB_NAME}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;`);
  await connection.query(`USE \`${DB_NAME}\`;`);

  console.log('Creating tables...');

  // 1. Divisions
  await connection.query(`
    CREATE TABLE IF NOT EXISTS divisions (
      id INT AUTO_INCREMENT PRIMARY KEY,
      code VARCHAR(50) NOT NULL UNIQUE,
      name VARCHAR(100) NOT NULL,
      description TEXT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
  `);

  // 2. Members
  await connection.query(`
    CREATE TABLE IF NOT EXISTS members (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(150) NOT NULL,
      role VARCHAR(150) NOT NULL,
      division VARCHAR(100) NOT NULL,
      avatar VARCHAR(255) DEFAULT '',
      instagram VARCHAR(100) DEFAULT '',
      is_leader BOOLEAN DEFAULT FALSE,
      status ENUM('active', 'inactive', 'alumni') DEFAULT 'active',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      INDEX idx_division (division)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
  `);

  // 3. Criteria
  await connection.query(`
    CREATE TABLE IF NOT EXISTS criteria (
      id INT AUTO_INCREMENT PRIMARY KEY,
      code VARCHAR(50) NOT NULL UNIQUE,
      name VARCHAR(100) NOT NULL,
      weight DECIMAL(4, 2) NOT NULL,
      description TEXT,
      icon VARCHAR(50) DEFAULT 'Star',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
  `);

  // 4. Evaluation Periods
  await connection.query(`
    CREATE TABLE IF NOT EXISTS evaluation_periods (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(100) NOT NULL UNIQUE,
      is_active BOOLEAN DEFAULT TRUE,
      start_date DATE,
      end_date DATE,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
  `);

  // 5. Evaluations (360 Degree)
  await connection.query(`
    CREATE TABLE IF NOT EXISTS evaluations (
      id VARCHAR(64) PRIMARY KEY,
      member_id INT NOT NULL,
      evaluator_name VARCHAR(150) DEFAULT 'Anonim',
      evaluator_role VARCHAR(150) DEFAULT 'Pengurus DKM',
      evaluator_type ENUM('LEADER', 'PEER', 'SELF') NOT NULL,
      period VARCHAR(100) NOT NULL DEFAULT 'Tengah Periode 2026/2027',
      score_discipline TINYINT NOT NULL DEFAULT 3,
      score_execution TINYINT NOT NULL DEFAULT 3,
      score_teamwork TINYINT NOT NULL DEFAULT 3,
      score_initiative TINYINT NOT NULL DEFAULT 3,
      score_ethics TINYINT NOT NULL DEFAULT 3,
      weighted_score DECIMAL(5, 1) NOT NULL DEFAULT 0,
      strengths TEXT,
      improvements TEXT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (member_id) REFERENCES members(id) ON DELETE CASCADE,
      INDEX idx_member (member_id),
      INDEX idx_evaluator_type (evaluator_type),
      INDEX idx_period (period)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
  `);

  console.log('Tables created successfully.');

  // Seed Divisions
  const divisions = [
    { code: 'BPO', name: 'BPO', description: 'Badan Pengawas Organisasi DKM' },
    { code: 'BPH_INTI', name: 'BPH Inti', description: 'Ketua Umum & Wakil Ketua Umum DKM' },
    { code: 'SEKRETARIS', name: 'Sekretaris', description: 'Kesekretariatan & Administrasi DKM' },
    { code: 'BENDAHARA', name: 'Bendahara', description: 'Keuangan & Manajemen Aset DKM' },
    { code: 'IDD', name: 'Islamic Development & Da\'wah', description: 'Pengembangan Keislaman & Dakwah Kampus' },
    { code: 'HRD', name: 'Human Resource', description: 'Pengembangan Sumber Daya Insani & Internal' },
    { code: 'PR', name: 'Public Relations', description: 'Hubungan Masyarakat & Eksternal DKM' },
    { code: 'DIGITECH', name: 'Digital Technology', description: 'Teknologi Informasi, Web & Sistem Digital DKM' },
    { code: 'SOSMED', name: 'Social Media Development', description: 'Pengembangan Konten & Media Sosial DKM' },
    { code: 'CREATIVE', name: 'Creative', description: 'Desain Grafis, Video Kreatif, & Branding' },
    { code: 'CIKARANG', name: 'Koordinator Cikarang', description: 'Pengurus Cabang DKM Kampus Cikarang' }
  ];

  for (const d of divisions) {
    await connection.query(
      `INSERT INTO divisions (code, name, description) VALUES (?, ?, ?)
       ON DUPLICATE KEY UPDATE name=VALUES(name), description=VALUES(description);`,
      [d.code, d.name, d.description]
    );
  }
  console.log(`Seeded ${divisions.length} divisions.`);

  // Seed Criteria
  const criteria = [
    { code: 'discipline', name: 'Kedisiplinan & Presensi', weight: 0.20, desc: 'Kehadiran tepat waktu dalam rapat, piket masjid, kajian, dan kegiatan rutin.', icon: 'Clock' },
    { code: 'execution', name: 'Eksekusi Amanah & Proker', weight: 0.25, desc: 'Kualitas hasil kerja, pemenuhan target program kerja, dan tanggung jawab amanah.', icon: 'CheckCircle2' },
    { code: 'teamwork', name: 'Kerjasama Tim & Komunikasi', weight: 0.20, desc: 'Ukhuwah, sinergi lintas divisi, keterbukaan komunikasi, dan saling mendukung.', icon: 'Users' },
    { code: 'initiative', name: 'Inisiatif & Problem Solving', weight: 0.15, desc: 'Kemampuan memberi ide solutif, proaktif bergerak tanpa menunggu komando.', icon: 'Lightbulb' },
    { code: 'ethics', name: 'Adab & Etos Dakwah Islami', weight: 0.20, desc: 'Akhlaqul karimah, keteladanan ibadah, dan komitmen menjaga marwah DKM.', icon: 'HeartHandshake' }
  ];

  for (const c of criteria) {
    await connection.query(
      `INSERT INTO criteria (code, name, weight, description, icon) VALUES (?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE name=VALUES(name), weight=VALUES(weight), description=VALUES(description);`,
      [c.code, c.name, c.weight, c.desc, c.icon]
    );
  }
  console.log(`Seeded ${criteria.length} criteria.`);

  // Seed Periods
  await connection.query(
    `INSERT INTO evaluation_periods (name, is_active, start_date, end_date) 
     VALUES ('Tengah Periode 2026/2027', 1, '2026-09-01', '2026-11-30')
     ON DUPLICATE KEY UPDATE is_active=1;`
  );

  // Seed Members from members.json
  const membersPath = path.join(process.cwd(), 'data', 'members.json');
  if (fs.existsSync(membersPath)) {
    const rawMembers = JSON.parse(fs.readFileSync(membersPath, 'utf8'));
    console.log(`Seeding ${rawMembers.length} members into MySQL...`);
    
    for (const m of rawMembers) {
      await connection.query(
        `INSERT INTO members (id, name, role, division, avatar, instagram, is_leader)
         VALUES (?, ?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE 
           name=VALUES(name), role=VALUES(role), division=VALUES(division), 
           avatar=VALUES(avatar), instagram=VALUES(instagram), is_leader=VALUES(is_leader);`,
        [m.id, m.name, m.role, m.division, m.avatar, m.instagram || '', m.is_leader ? 1 : 0]
      );
    }
    console.log('Members seeded successfully.');
  }

  // Seed Evaluations from evaluations.json
  const evalsPath = path.join(process.cwd(), 'data', 'evaluations.json');
  if (fs.existsSync(evalsPath)) {
    const rawEvals = JSON.parse(fs.readFileSync(evalsPath, 'utf8'));
    console.log(`Seeding ${rawEvals.length} evaluations into MySQL...`);

    for (const e of rawEvals) {
      await connection.query(
        `INSERT INTO evaluations 
         (id, member_id, evaluator_name, evaluator_role, evaluator_type, period, score_discipline, score_execution, score_teamwork, score_initiative, score_ethics, weighted_score, strengths, improvements, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE 
           weighted_score=VALUES(weighted_score), strengths=VALUES(strengths), improvements=VALUES(improvements);`,
        [
          e.id,
          e.memberId,
          e.evaluatorName,
          e.evaluatorRole,
          e.evaluatorType,
          e.period,
          e.scores.discipline,
          e.scores.execution,
          e.scores.teamwork,
          e.scores.initiative,
          e.scores.ethics,
          e.weightedScore,
          e.qualitative?.strengths || '',
          e.qualitative?.improvements || '',
          e.createdAt ? new Date(e.createdAt) : new Date()
        ]
      );
    }
    console.log('Evaluations seeded successfully.');
  }

  await connection.end();
  console.log('\n>>> MySQL Database setup and seed completed successfully! <<<');
}

setup().catch(err => {
  console.error('MySQL Setup Error:', err);
  process.exit(1);
});

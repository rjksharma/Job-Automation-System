import mysql from 'mysql2/promise';

let pool = null;
let databaseStatus = 'disconnected';
let initializationPromise = null;

const schemaStatements = [
  `
    CREATE TABLE IF NOT EXISTS users (
      id INT AUTO_INCREMENT PRIMARY KEY,
      first_name VARCHAR(255) NOT NULL,
      last_name VARCHAR(255) NOT NULL,
      email VARCHAR(255) NOT NULL UNIQUE,
      password VARCHAR(255) NOT NULL,
      phone VARCHAR(50),
      photo_url TEXT,
      location LONGTEXT,
      bio TEXT,
      website TEXT,
      linkedin_profile TEXT,
      experiences LONGTEXT,
      skills LONGTEXT,
      cvs LONGTEXT,
      job_preferences LONGTEXT,
      automation_settings LONGTEXT,
      is_verified TINYINT(1) NOT NULL DEFAULT 0,
      is_active TINYINT(1) NOT NULL DEFAULT 1,
      created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
  `,
  `
    CREATE TABLE IF NOT EXISTS jobs (
      id INT AUTO_INCREMENT PRIMARY KEY,
      title VARCHAR(255) NOT NULL,
      company VARCHAR(255) NOT NULL,
      description LONGTEXT,
      responsibilities LONGTEXT,
      qualifications LONGTEXT,
      location_city VARCHAR(255),
      location_state VARCHAR(255),
      location_country VARCHAR(255),
      job_type VARCHAR(50),
      work_mode VARCHAR(50),
      salary_min DECIMAL(12, 2),
      salary_max DECIMAL(12, 2),
      salary_currency VARCHAR(10),
      experience_min INT,
      experience_max INT,
      level VARCHAR(50),
      skills LONGTEXT,
      company_website TEXT,
      official_email VARCHAR(255),
      hr_email VARCHAR(255),
      contact_person LONGTEXT,
      posted_date DATETIME,
      expiry_date DATETIME,
      source VARCHAR(100),
      source_url TEXT,
      external_job_id VARCHAR(255),
      is_active TINYINT(1) NOT NULL DEFAULT 1,
      created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
  `,
  `
    CREATE TABLE IF NOT EXISTS applications (
      id INT AUTO_INCREMENT PRIMARY KEY,
      user_id INT NOT NULL,
      job_id INT NOT NULL,
      job_title VARCHAR(255),
      company VARCHAR(255),
      applied_date DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      status VARCHAR(50) NOT NULL DEFAULT 'Pending',
      application_method VARCHAR(50) NOT NULL DEFAULT 'Auto',
      email_sent TINYINT(1) NOT NULL DEFAULT 0,
      email_details LONGTEXT,
      cover_letter LONGTEXT,
      resume_used VARCHAR(255),
      notes LONGTEXT,
      last_status_update DATETIME,
      response LONGTEXT,
      follow_ups LONGTEXT,
      salary DECIMAL(12, 2),
      is_bookmarked TINYINT(1) NOT NULL DEFAULT 0,
      created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      CONSTRAINT fk_applications_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      CONSTRAINT fk_applications_job FOREIGN KEY (job_id) REFERENCES jobs(id) ON DELETE CASCADE,
      CONSTRAINT uq_user_job UNIQUE (user_id, job_id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
  `,
  `
    CREATE TABLE IF NOT EXISTS saved_jobs (
      id INT AUTO_INCREMENT PRIMARY KEY,
      user_id INT NOT NULL,
      job_id INT NOT NULL,
      created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      CONSTRAINT fk_saved_jobs_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      CONSTRAINT fk_saved_jobs_job FOREIGN KEY (job_id) REFERENCES jobs(id) ON DELETE CASCADE,
      CONSTRAINT uq_saved_job UNIQUE (user_id, job_id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
  `,
  `
    CREATE TABLE IF NOT EXISTS user_job_matches (
      id INT AUTO_INCREMENT PRIMARY KEY,
      user_id INT NOT NULL,
      job_id INT NOT NULL,
      tracking_status VARCHAR(50) NOT NULL DEFAULT 'Discovered',
      is_saved TINYINT(1) NOT NULL DEFAULT 0,
      is_queued TINYINT(1) NOT NULL DEFAULT 0,
      match_score INT,
      matched_skills LONGTEXT,
      matched_reasons LONGTEXT,
      search_filters LONGTEXT,
      first_seen_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      last_seen_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      last_action_at DATETIME,
      created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      CONSTRAINT fk_user_job_matches_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      CONSTRAINT fk_user_job_matches_job FOREIGN KEY (job_id) REFERENCES jobs(id) ON DELETE CASCADE,
      CONSTRAINT uq_user_job_match UNIQUE (user_id, job_id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
  `,
];

const getDatabaseConfig = () => ({
  host: process.env.MYSQL_HOST || 'localhost',
  port: Number(process.env.MYSQL_PORT || 3306),
  user: process.env.MYSQL_USER || 'root',
  password: process.env.MYSQL_PASSWORD || '',
  database: process.env.MYSQL_DATABASE || 'job_automation',
});

const createPool = (config) =>
  mysql.createPool({
    host: config.host,
    port: config.port,
    user: config.user,
    password: config.password,
    database: config.database,
    waitForConnections: true,
    connectionLimit: Number(process.env.MYSQL_CONNECTION_LIMIT || 10),
    queueLimit: 0,
    namedPlaceholders: true,
  });

const ensureSchema = async () => {
  for (const statement of schemaStatements) {
    await pool.query(statement);
  }
};

export const initializeDatabase = async () => {
  if (pool && databaseStatus === 'connected') {
    return pool;
  }

  if (initializationPromise) {
    return initializationPromise;
  }

  initializationPromise = (async () => {
    const config = getDatabaseConfig();

    try {
      databaseStatus = 'connecting';

      const bootstrapConnection = await mysql.createConnection({
        host: config.host,
        port: config.port,
        user: config.user,
        password: config.password,
      });

      await bootstrapConnection.query(
        `CREATE DATABASE IF NOT EXISTS \`${config.database}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`
      );
      await bootstrapConnection.end();

      pool = createPool(config);
      await pool.query('SELECT 1');
      await ensureSchema();

      databaseStatus = 'connected';
      console.log(`MySQL connected successfully to ${config.database}`);

      return pool;
    } catch (error) {
      databaseStatus = 'disconnected';
      pool = null;
      console.error('MySQL connection error:', error.message);
      return null;
    } finally {
      initializationPromise = null;
    }
  })();

  return initializationPromise;
};

export const getDatabaseStatus = () => databaseStatus;

export const isDatabaseConnected = () => databaseStatus === 'connected' && Boolean(pool);

export const query = async (sql, params = []) => {
  if (!isDatabaseConnected()) {
    await initializeDatabase();
  }

  if (!pool) {
    throw new Error('Database is not connected. Start MySQL or update MYSQL_* settings before using the API.');
  }

  const [rows] = await pool.query(sql, params);
  return rows;
};

export const closeDatabase = async () => {
  if (pool) {
    await pool.end();
    pool = null;
  }

  databaseStatus = 'disconnected';
};

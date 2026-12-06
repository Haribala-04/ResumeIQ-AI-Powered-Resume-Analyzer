-- =====================================================================
-- AI Resume Analyzer - MySQL schema
-- Run in MySQL Workbench (or: mysql -u root -p < database/schema.sql)
--
-- NOTE: Spring Boot also creates/updates this table automatically
-- (spring.jpa.hibernate.ddl-auto=update). This script is for reference,
-- manual setup, and for creating a dedicated application user.
-- =====================================================================

CREATE DATABASE IF NOT EXISTS resume_analyzer_db
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE resume_analyzer_db;

CREATE TABLE IF NOT EXISTS analysis_history (
    id                BIGINT       NOT NULL AUTO_INCREMENT,
    resume_filename   VARCHAR(255) NOT NULL,
    job_description   TEXT         NOT NULL,
    match_percentage  DOUBLE       NULL,       -- NULL when the job description had no recognized skills
    resume_skills     JSON         NULL,       -- e.g. ["Java", "Spring Boot", "MySQL"]
    required_skills   JSON         NULL,
    matching_skills   JSON         NULL,
    missing_skills    JSON         NULL,
    suggestions       JSON         NULL,       -- [{"type":"warning","title":"...","message":"..."}]
    created_at        DATETIME(6)  NOT NULL,
    PRIMARY KEY (id),
    INDEX idx_analysis_created_at (created_at)
) ENGINE = InnoDB;

-- Optional: a dedicated user instead of root (change the password!)
-- CREATE USER IF NOT EXISTS 'resume_user'@'localhost' IDENTIFIED BY 'ChangeMe_123!';
-- GRANT ALL PRIVILEGES ON resume_analyzer_db.* TO 'resume_user'@'localhost';
-- FLUSH PRIVILEGES;

-- Useful queries for your demo:
-- SELECT id, resume_filename, match_percentage, created_at FROM analysis_history ORDER BY created_at DESC;
-- SELECT id, JSON_LENGTH(missing_skills) AS missing_count, missing_skills FROM analysis_history;

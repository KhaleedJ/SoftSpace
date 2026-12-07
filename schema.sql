-- Optional: requests.php creates this automatically. Use this file only if you prefer to import it in phpMyAdmin.
CREATE DATABASE IF NOT EXISTS softspace CHARACTER SET utf8mb4;
USE softspace;
CREATE TABLE IF NOT EXISTS requests (
  id          VARCHAR(20)  NOT NULL PRIMARY KEY,
  type        ENUM('booking','advice_request') NOT NULL,
  alias       VARCHAR(60)  NOT NULL,
  therapist   VARCHAR(80)  NULL,
  slot        VARCHAR(60)  NULL,
  mood        VARCHAR(20)  NULL,
  sleep_hours DECIMAL(4,1) NULL,
  danger      TINYINT(1)   NOT NULL DEFAULT 0,
  note        VARCHAR(500) NULL,
  status      VARCHAR(20)  NOT NULL DEFAULT 'new',
  created_at  DATETIME     NOT NULL,
  updated_at  DATETIME     NOT NULL
) CHARACTER SET utf8mb4;

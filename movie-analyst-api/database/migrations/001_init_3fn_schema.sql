CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  email VARCHAR(255) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  display_name VARCHAR(120) NOT NULL,
  role VARCHAR(32) NOT NULL DEFAULT 'user',
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS publications (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(250) NOT NULL UNIQUE,
  website_url TEXT NULL,
  avatar_url TEXT NULL,
  created_by INT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_publications_created_by
    FOREIGN KEY (created_by) REFERENCES users(id)
    ON DELETE SET NULL ON UPDATE CASCADE
);

CREATE TABLE IF NOT EXISTS reviewers (
  id INT AUTO_INCREMENT PRIMARY KEY,
  publication_id INT NOT NULL,
  name VARCHAR(255) NOT NULL,
  avatar_url TEXT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_reviewers_publication
    FOREIGN KEY (publication_id) REFERENCES publications(id)
    ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE TABLE IF NOT EXISTS movies (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(250) NOT NULL,
  release_year SMALLINT NOT NULL,
  synopsis TEXT NULL,
  poster_url TEXT NULL,
  created_by INT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_movies_created_by
    FOREIGN KEY (created_by) REFERENCES users(id)
    ON DELETE SET NULL ON UPDATE CASCADE
);

CREATE TABLE IF NOT EXISTS movie_watch_sources (
  id INT AUTO_INCREMENT PRIMARY KEY,
  movie_id INT NOT NULL,
  source_type VARCHAR(32) NOT NULL,
  provider_name VARCHAR(150) NOT NULL,
  watch_url TEXT NOT NULL,
  created_by INT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_watch_sources_movie
    FOREIGN KEY (movie_id) REFERENCES movies(id)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_watch_sources_created_by
    FOREIGN KEY (created_by) REFERENCES users(id)
    ON DELETE SET NULL ON UPDATE CASCADE
);

CREATE TABLE IF NOT EXISTS reviews (
  id INT AUTO_INCREMENT PRIMARY KEY,
  movie_id INT NOT NULL,
  reviewer_id INT NOT NULL,
  score INT NOT NULL,
  review_url TEXT NULL,
  comment TEXT NULL,
  created_by INT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_reviews_movie
    FOREIGN KEY (movie_id) REFERENCES movies(id)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_reviews_reviewer
    FOREIGN KEY (reviewer_id) REFERENCES reviewers(id)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_reviews_created_by
    FOREIGN KEY (created_by) REFERENCES users(id)
    ON DELETE SET NULL ON UPDATE CASCADE
);

CREATE INDEX idx_publications_created_by_id
  ON publications (created_by, id);

CREATE INDEX idx_users_active_display_name
  ON users (is_active, display_name);

CREATE INDEX idx_reviews_reviewer_created
  ON reviews (reviewer_id, created_at DESC, id DESC);

CREATE INDEX idx_reviewers_publication_name
  ON reviewers (publication_id, name);

CREATE INDEX idx_users_display_name
  ON users (display_name);

CREATE INDEX idx_reviews_movie_reviewer
  ON reviews (movie_id, reviewer_id);

CREATE INDEX idx_reviews_created_id
  ON reviews (created_at DESC, id DESC);

CREATE INDEX idx_reviewers_pub_name
  ON reviewers (publication_id, name);

CREATE INDEX idx_publications_created_by_id
  ON publications (created_by, id);

CREATE INDEX idx_publications_created_by_id
  ON publications (created_by, id);

CREATE INDEX idx_publications_name
  ON publications (name);

CREATE INDEX idx_watch_sources_movie_id
  ON movie_watch_sources (movie_id, id);

CREATE INDEX idx_watch_sources_movie_provider_type
  ON movie_watch_sources (movie_id, provider_name, source_type);

CREATE INDEX idx_movies_title
  ON movies (title);

CREATE INDEX idx_reviews_movie_score
  ON reviews (movie_id, score);

CREATE INDEX idx_watch_sources_movie_id
  ON movie_watch_sources (movie_id, id);
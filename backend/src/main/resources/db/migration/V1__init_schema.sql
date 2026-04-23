-- DoubleChief v1 MVP Schema
-- Focused on: meetings, transcription, action items

-- Users
CREATE TABLE users (
    id          BIGSERIAL PRIMARY KEY,
    email       VARCHAR(255) NOT NULL UNIQUE,
    password    VARCHAR(255) NOT NULL,
    first_name  VARCHAR(100) NOT NULL,
    last_name   VARCHAR(100) NOT NULL,
    avatar_url  VARCHAR(500),
    enabled     BOOLEAN NOT NULL DEFAULT TRUE,
    account_non_expired         BOOLEAN NOT NULL DEFAULT TRUE,
    account_non_locked          BOOLEAN NOT NULL DEFAULT TRUE,
    credentials_non_expired     BOOLEAN NOT NULL DEFAULT TRUE,
    created_at  TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at  TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE user_roles (
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    role    VARCHAR(50) NOT NULL,
    PRIMARY KEY (user_id, role)
);

-- Meetings
CREATE TABLE meetings (
    id              BIGSERIAL PRIMARY KEY,
    user_id         BIGINT NOT NULL REFERENCES users(id),
    title           VARCHAR(255) NOT NULL,
    description     TEXT,
    platform        VARCHAR(50),
    meeting_url     VARCHAR(1000),
    start_time      TIMESTAMP,
    end_time        TIMESTAMP,
    status          VARCHAR(50) NOT NULL DEFAULT 'UPCOMING',
    vexa_bot_id     VARCHAR(255),
    google_event_id VARCHAR(500),
    created_at      TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Transcript entries (populated by Vexa bot callbacks)
CREATE TABLE transcript_entries (
    id                  BIGSERIAL PRIMARY KEY,
    meeting_id          BIGINT NOT NULL REFERENCES meetings(id) ON DELETE CASCADE,
    speaker_name        VARCHAR(255) NOT NULL DEFAULT 'Unknown',
    content             TEXT NOT NULL,
    timestamp_seconds   DOUBLE PRECISION DEFAULT 0,
    created_at          TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Action items
CREATE TABLE action_items (
    id          BIGSERIAL PRIMARY KEY,
    meeting_id  BIGINT NOT NULL REFERENCES meetings(id) ON DELETE CASCADE,
    user_id     BIGINT REFERENCES users(id),
    title       VARCHAR(500) NOT NULL,
    description TEXT,
    assignee    VARCHAR(255),
    due_date    DATE,
    priority    VARCHAR(20) NOT NULL DEFAULT 'MEDIUM',
    completed   BOOLEAN NOT NULL DEFAULT FALSE,
    completed_at TIMESTAMP,
    created_at  TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at  TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Indexes
CREATE INDEX idx_meetings_user_id   ON meetings(user_id);
CREATE INDEX idx_meetings_status    ON meetings(status);
CREATE INDEX idx_meetings_start     ON meetings(start_time);
CREATE INDEX idx_transcript_meeting ON transcript_entries(meeting_id);
CREATE INDEX idx_transcript_created ON transcript_entries(created_at);
CREATE INDEX idx_action_meeting     ON action_items(meeting_id);
CREATE INDEX idx_action_completed   ON action_items(completed);

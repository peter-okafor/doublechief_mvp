-- Google Calendar OAuth credentials
CREATE TABLE google_credentials (
    id              BIGSERIAL PRIMARY KEY,
    user_id         BIGINT NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
    access_token    TEXT NOT NULL,
    refresh_token   TEXT,
    expiry_time     BIGINT,
    calendar_id     VARCHAR(255) DEFAULT 'primary',
    sync_token      VARCHAR(500),
    connected_at    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_google_creds_user ON google_credentials(user_id);

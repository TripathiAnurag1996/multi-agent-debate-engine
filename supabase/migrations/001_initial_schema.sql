-- ============================================================================
-- PostDebate — Initial Schema
-- Migration: 001_initial_schema.sql
-- Created:   2026-02-15
-- ============================================================================

-- Enable UUID generation
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ──────────────────────────────────────────────────────────────────────────────
-- USERS
-- ──────────────────────────────────────────────────────────────────────────────

CREATE TABLE users (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email               VARCHAR(255) UNIQUE NOT NULL,
  password_hash       VARCHAR(255),               -- NULL if OAuth-only
  full_name           VARCHAR(255),
  avatar_url          TEXT,

  -- Subscription
  tier                VARCHAR(20)  DEFAULT 'free'  CHECK (tier IN ('free', 'pro', 'team')),
  credits_remaining   INTEGER      DEFAULT 5       CHECK (credits_remaining >= 0),
  credits_reset_date  DATE         DEFAULT CURRENT_DATE + INTERVAL '1 month',

  -- Brand voice
  voice_profile       JSONB,

  -- Lifecycle
  onboarding_completed BOOLEAN     DEFAULT false,
  is_active           BOOLEAN      DEFAULT true,
  created_at          TIMESTAMPTZ  DEFAULT now(),
  updated_at          TIMESTAMPTZ  DEFAULT now(),
  last_login          TIMESTAMPTZ
);

CREATE INDEX idx_users_email ON users (email);
CREATE INDEX idx_users_tier  ON users (tier);

-- ──────────────────────────────────────────────────────────────────────────────
-- POSTS
-- ──────────────────────────────────────────────────────────────────────────────

CREATE TABLE posts (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id             UUID NOT NULL REFERENCES users (id) ON DELETE CASCADE,

  -- Input
  brief               TEXT        NOT NULL,
  target_audience     VARCHAR(100),
  tone                VARCHAR(50),
  constraints         JSONB,                      -- { mustInclude, mustAvoid }

  -- Output
  final_content       TEXT        NOT NULL,
  word_count          INTEGER,
  character_count     INTEGER,
  engagement_score    INTEGER     CHECK (engagement_score BETWEEN 0 AND 100),

  -- Debate meta
  debate_rounds       INTEGER     DEFAULT 1       CHECK (debate_rounds BETWEEN 1 AND 3),
  consensus_score     DECIMAL(3,2)                CHECK (consensus_score BETWEEN 0 AND 1),
  revision_count      INTEGER     DEFAULT 0       CHECK (revision_count BETWEEN 0 AND 2),
  parent_post_id      UUID        REFERENCES posts (id) ON DELETE SET NULL,  -- links revisions

  -- Status
  status              VARCHAR(20) DEFAULT 'completed' CHECK (status IN ('generating','completed','failed')),

  -- LinkedIn tracking (optional)
  published_to_linkedin BOOLEAN   DEFAULT false,
  linkedin_engagement   JSONB,                    -- { views, likes, comments, shares }

  -- Timestamps
  created_at          TIMESTAMPTZ DEFAULT now(),
  updated_at          TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_posts_user_id    ON posts (user_id);
CREATE INDEX idx_posts_created_at ON posts (created_at DESC);
CREATE INDEX idx_posts_status     ON posts (status);

-- ──────────────────────────────────────────────────────────────────────────────
-- AGENT DEBATES
-- ──────────────────────────────────────────────────────────────────────────────

CREATE TABLE agent_debates (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id             UUID NOT NULL REFERENCES posts (id) ON DELETE CASCADE,

  round_number        INTEGER      NOT NULL        CHECK (round_number >= 1),
  agent_name          VARCHAR(50)  NOT NULL,       -- Creator, Critic, Engagement, BrandVoice

  input_content       TEXT,                        -- what the agent received
  output_content      TEXT,                        -- what the agent produced
  analysis            TEXT,                        -- reasoning / rationale
  suggestions         JSONB,                       -- array of specific suggestions
  vote                VARCHAR(20),                 -- approve, revise, reject
  confidence          DECIMAL(3,2)                 CHECK (confidence BETWEEN 0 AND 1),

  processing_time_ms  INTEGER,                     -- latency tracking

  created_at          TIMESTAMPTZ  DEFAULT now()
);

CREATE INDEX idx_debates_post_id ON agent_debates (post_id);
CREATE INDEX idx_debates_agent   ON agent_debates (agent_name);

-- ──────────────────────────────────────────────────────────────────────────────
-- VOICE TRAINING SAMPLES
-- ──────────────────────────────────────────────────────────────────────────────

CREATE TABLE voice_training_samples (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  sample_text TEXT NOT NULL,
  source      VARCHAR(50) DEFAULT 'manual_paste', -- manual_paste, linkedin_import
  analyzed    BOOLEAN     DEFAULT false,
  created_at  TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_voice_samples_user_id ON voice_training_samples (user_id);

-- ──────────────────────────────────────────────────────────────────────────────
-- USAGE LOGS
-- ──────────────────────────────────────────────────────────────────────────────

CREATE TABLE usage_logs (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id          UUID REFERENCES users (id) ON DELETE SET NULL,
  action           VARCHAR(50) NOT NULL,          -- generate_post, revise_post, train_voice
  credits_consumed INTEGER     DEFAULT 1,
  metadata         JSONB,
  created_at       TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_usage_user_id    ON usage_logs (user_id);
CREATE INDEX idx_usage_created_at ON usage_logs (created_at);

-- ──────────────────────────────────────────────────────────────────────────────
-- AUTO-UPDATE updated_at TRIGGER
-- ──────────────────────────────────────────────────────────────────────────────

CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_users_updated_at
  BEFORE UPDATE ON users
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER trg_posts_updated_at
  BEFORE UPDATE ON posts
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ============================================================================
-- ROLLBACK (paste manually if you need to undo this migration)
-- ============================================================================
--
-- DROP TRIGGER IF EXISTS trg_posts_updated_at ON posts;
-- DROP TRIGGER IF EXISTS trg_users_updated_at ON users;
-- DROP FUNCTION IF EXISTS update_updated_at();
-- DROP TABLE IF EXISTS usage_logs;
-- DROP TABLE IF EXISTS voice_training_samples;
-- DROP TABLE IF EXISTS agent_debates;
-- DROP TABLE IF EXISTS posts;
-- DROP TABLE IF EXISTS users;
-- DROP EXTENSION IF EXISTS "pgcrypto";

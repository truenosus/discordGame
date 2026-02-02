-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Daily Challenges table
CREATE TABLE daily_challenges (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  date DATE UNIQUE NOT NULL,
  year INTEGER NOT NULL,
  real_content TEXT NOT NULL,
  fake_content TEXT NOT NULL,
  source_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- User Profiles table
CREATE TABLE user_profiles (
  id UUID PRIMARY KEY REFERENCES auth.users,
  discord_id TEXT UNIQUE,
  current_streak INTEGER DEFAULT 0,
  max_streak INTEGER DEFAULT 0,
  last_played DATE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- User Guesses table
CREATE TABLE user_guesses (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES user_profiles(id),
  challenge_id UUID REFERENCES daily_challenges(id),
  is_correct BOOLEAN NOT NULL,
  guessed_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, challenge_id)
);

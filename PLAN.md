# THE EPOCH: Implementation Plan

## Project Overview
"The Epoch" is a daily micro-game where users must distinguish between a real historical news article and an AI-generated one from the same year. It features era-accurate UI themes and is cross-platform (Web + Discord Activity).

## Tech Stack
- **Framework:** Next.js 15 (App Router)
- **Styling:** Tailwind CSS (Decade-specific themes via CSS variables)
- **Database/Auth:** Supabase (PostgreSQL for daily logs and streaks)
- **AI:** OpenAI/Anthropic API (Temporal prompt engineering)
- **Platform:** Vercel (Hosting), Discord Embedded App SDK (Activities)

## Core Features
1. **Daily Challenge:** One fixed pair of articles per 24 hours for everyone.
2. **Temporal UI:** Dynamic CSS themes (Sepia for 1920s, Neon for 1980s, etc.).
3. **AI Generation:** Prompt engineering to ensure zero anachronisms in fake news.
4. **Unified Identity:** Discord/Web account syncing via Supabase.
5. **Viral Sharing:** Wordle-style clipboard strings and Discord "Post to Channel."

## Implementation Phases

### Phase 1: Foundation & Theming
- [ ] Scaffold Next.js app with Tailwind.
- [ ] Implement `ThemeContext` to handle dynamic UI shifting based on a `year` variable.
- [ ] Create basic "Card" components for the two articles.

### Phase 2: Sourcing & AI Logic
- [ ] Integrate **Chronicling America API** for historical news sourcing.
- [ ] Create a `/api/generate-fake` route with the "Temporal System Prompt."
- [ ] Implement logic to prevent modern slang in historical fake articles.

### Phase 3: Database & Streaks
- [ ] Set up Supabase schema:
  - `daily_challenges`: Stores the real/fake pair for each day.
  - `user_profiles`: Stores Discord ID, Web ID, and Current Streak.
  - `user_guesses`: Logs daily completions.

### Phase 4: Discord Integration
- [ ] Install `@discord/embedded-app-sdk`.
- [ ] Implement platform detection (Web vs. Discord).
- [ ] Set up Discord OAuth flow for identity syncing.

### Phase 5: Polishing & Launch
- [ ] Add "Satisfaction Loop" animations (Framer Motion).
- [ ] Implement the viral sharing logic.
- [ ] Deploy to Vercel and configure Discord Activity Mapping.

## Database Schema (Draft)
```sql
CREATE TABLE daily_challenges (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  date DATE UNIQUE,
  year INTEGER,
  real_content TEXT,
  fake_content TEXT,
  source_url TEXT
);

CREATE TABLE user_profiles (
  id UUID PRIMARY KEY REFERENCES auth.users,
  discord_id TEXT UNIQUE,
  current_streak INTEGER DEFAULT 0,
  max_streak INTEGER DEFAULT 0,
  last_played DATE
);
```

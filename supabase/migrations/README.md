# Consensus Supabase Migrations

## Convention

Migration files follow the naming pattern:

```
NNN_description.sql
```

Where `NNN` is a zero-padded sequential number (001, 002, 003…).

## Running Migrations

### Option A: Supabase Dashboard

1. Open your Supabase project → **SQL Editor**
2. Paste the contents of each migration file in order
3. Click **Run**

### Option B: Supabase CLI

```bash
# Install the CLI
npm install -g supabase

# Link to your project
supabase link --project-ref <your-project-ref>

# Run all pending migrations
supabase db push
```

### Option C: Direct psql

```bash
psql $DATABASE_URL -f supabase/migrations/001_initial_schema.sql
```

## Creating New Migrations

1. Create a new file: `supabase/migrations/NNN_description.sql`
2. Write the `UP` SQL at the top
3. Add `ROLLBACK` SQL inside a comment block at the bottom
4. Test on staging before production

## Current Migrations

| File                     | Description                                                                  |
| ------------------------ | ---------------------------------------------------------------------------- |
| `001_initial_schema.sql` | Core tables: users, posts, agent_debates, voice_training_samples, usage_logs |

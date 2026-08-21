# GameDay Arena

GameDay Arena is a Next.js application for FERWABA basketball matchday participation. Fans can join events with an event code, play interactive games, vote, predict, complete quests, and view leaderboards. Signed-in users can also build one fantasy team per round.

## Requirements

- Node.js 20 or newer
- A Supabase project
- Supabase Auth with the Email provider enabled

## Install and run

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

For production:

```bash
npm run build
npm run start
```

On Windows PowerShell, use `npm.cmd` if PowerShell blocks the `npm` script.

## Environment variables

Create `.env.local` in the project root:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

The service-role key is server-only. Never commit `.env.local` or expose the service-role key in browser code.

## Supabase setup

Run these migrations in the Supabase SQL Editor in order:

1. `supabase/migrations/202606100001_gameday_arena_schema.sql`
2. `supabase/migrations/20260821_rbl_fantasy.sql`
3. `supabase/migrations/202608210002_roles.sql`

The migrations create event, fan, fantasy, and role tables with Row Level Security policies.

### Create the first admin

1. Open `/sign-in` and create an account.
2. Copy the account user ID from Supabase Authentication.
3. Run this SQL in the Supabase SQL Editor:

```sql
insert into public.user_roles (user_id, role)
values ('AUTH_USER_ID', 'admin')
on conflict (user_id) do update set role = 'admin';
```

All other authenticated users are players. Players can play games, create one fantasy team per round, edit that team before lock, and view published fantasy scores. Admins can manage events and fantasy operations.

## Navigation and fan use

The global header is available on every page. It links to Home, Fantasy, Fantasy Leaderboard, Broadcast, and Admin for authorized users.

### Event games

1. Open `/`.
2. Enter an event code under **Play Event Games**, or select a listed live event.
3. Enter a nickname once for that event.
4. Return visits show **Continue to event** with the saved alias.
5. Use the event lobby to access Beat the Buzzer, Predictions, MVP Voting, Trivia, Arena Quest, and the event leaderboard.

Event joining is available during the configured event window. Events marked `completed` or `archived` cannot be joined, and live events stop accepting joins after their scheduled duration.

### Fantasy

1. Open `/fantasy`.
2. Sign in, then choose a round and select **Build team**.
3. Select five players, with no more than three from one club.
4. Choose one Captain for 2x points and one X-Factor for 1.5x points.
5. Save the team. Returning to the round restores the same team for editing.
6. View published rankings at `/fantasy/leaderboard`.

Fantasy entries are unique per user and round and lock server-side at `fantasy_rounds.locks_at`.

## Admin use

Open `/admin` or `/admin/events` as an administrator.

- Create events at `/admin/events/new`.
- View all created events at `/admin/events`.
- Edit title, code, venue, teams, start time, duration, and status.
- Change status through `draft`, `published`, `live`, `completed`, and `archived`.
- Delete events with confirmation.
- Open event details for fan links, QR screens, analytics, AI tools, and broadcast displays.
- Use `/fantasy/admin` to import rosters, sync LiveStats, calculate scores, and publish results.

Recommended event lifecycle: `draft` -> `published` -> `live` -> `completed`.

## Routes

```text
/                         Home and event-code entry
/sign-in                  Supabase sign-in and registration
/join/[eventCode]         Join an event with a nickname
/event/[eventId]          Event game lobby
/display/[eventId]        Broadcast screens
/fantasy                  Fantasy rounds
/fantasy/play             Fantasy team builder
/fantasy/leaderboard      Published fantasy scores
/fantasy/admin            Fantasy administration
/admin                    GameDay administration
/admin/events             Event list and management
/admin/events/new         Create an event
/admin/events/[eventId]   Event details and tools
```

## Fantasy LiveStats workflow

1. Open `/fantasy/admin` as an admin.
2. Create a round with a LiveStats URL or game ID.
3. Use the JSON upload fallback if the provider endpoint rejects the request.
4. Sync final stats.
5. Calculate scores.
6. Publish the round.

The provider adapter is `src/lib/fantasy/livestats.ts` and recognizes common Genius/FIBA fields such as `sPoints`, `sReboundsTotal`, `sAssists`, `sSteals`, `sBlocks`, `sTurnovers`, and `sEfficiency`.

## Troubleshooting

- If Supabase calls fail, verify the three Supabase environment variables and restart the dev server.
- If `/admin` redirects home, the signed-in account is not assigned the `admin` role.
- If an event cannot be joined, check its status, start time, duration, and join window.
- If no fantasy players appear, an admin must import the competition roster.
- If PowerShell rejects `npm`, run the command with `npm.cmd`.

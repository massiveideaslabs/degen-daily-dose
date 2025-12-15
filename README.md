<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# Degen's Daily Dose

An automated blog that aggregates memecoin market news and "degen" culture, generating daily blog posts using AI.

## Features

- 🤖 **AI-Powered Articles**: Uses Google Gemini AI to generate daily recaps of memecoin news
- ⏰ **Scheduled Posts**: Automatically generates and publishes articles daily at 9AM EST
- 📚 **Article Archive**: Browse all historical articles
- 🎨 **Modern UI**: Clean, terminal-inspired design
- 🔐 **Admin Panel**: Manage articles and customize AI prompts

## Tech Stack

- **Frontend**: Next.js 14 (App Router), React, TypeScript, Tailwind CSS
- **Backend**: Next.js API Routes
- **Database**: PostgreSQL (Railway)
- **AI**: Google Gemini API
- **Hosting**: Vercel (Frontend + API), Railway (Database)

## Setup

### Prerequisites

- Node.js 18+ 
- PostgreSQL database (Railway recommended)
- Google Gemini API key

### Local Development

1. **Clone and install dependencies:**
   ```bash
   npm install
   ```

2. **Set up environment variables:**
   
   Create a `.env.local` file in the root directory:
   ```env
   GEMINI_API_KEY=your_gemini_api_key_here
   DATABASE_URL=postgresql://user:password@host:port/database
   CRON_SECRET=your_random_secret_here
   ADMIN_PASSWORD=pumpitup
   ```

3. **Set up the database:**
   
   Connect to your PostgreSQL database and run the schema:
   ```bash
   psql $DATABASE_URL -f lib/db/schema.sql
   ```
   
   Or manually execute the SQL in `lib/db/schema.sql`.

4. **Run the development server:**
   ```bash
   npm run dev
   ```
   
   Open [http://localhost:3000](http://localhost:3000) in your browser.

## Deployment

### Railway (Database)

1. Create a new PostgreSQL database on Railway
2. Copy the connection string to your `DATABASE_URL` environment variable
3. Run the schema migration (see Setup step 3)

### Vercel (Frontend + API)

1. Push your code to GitHub
2. Import the project in Vercel
3. Add environment variables in Vercel dashboard:
   - `GEMINI_API_KEY`
   - `DATABASE_URL` (from Railway)
   - `CRON_SECRET` (random secret)
   - `ADMIN_PASSWORD` (optional)
4. Deploy

### Scheduled Generation

The app uses Vercel Cron Jobs to generate articles daily at 9AM EST (13:00 UTC).

**Note:** Vercel Cron uses UTC time. The current schedule is set to `0 13 * * *` (1:00 PM UTC = 9:00 AM EST during standard time). You may need to adjust for daylight saving time.

To manually trigger generation (for testing):
```bash
curl -X POST https://your-domain.vercel.app/api/generate \
  -H "Authorization: Bearer YOUR_CRON_SECRET"
```

## Project Structure

```
├── app/
│   ├── api/              # API routes
│   │   ├── articles/     # Article endpoints
│   │   ├── generate/     # Article generation (cron)
│   │   └── admin/        # Admin endpoints
│   ├── post/[slug]/      # Individual post pages
│   └── page.tsx          # Home page (blog listing)
├── components/           # React components
├── lib/
│   └── db/              # Database utilities
├── services/            # Business logic (Gemini service)
└── types.ts             # TypeScript types
```

## Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `GEMINI_API_KEY` | Google Gemini API key | Yes |
| `DATABASE_URL` | PostgreSQL connection string | Yes |
| `CRON_SECRET` | Secret for protecting cron endpoint | Yes |
| `ADMIN_PASSWORD` | Admin panel password (default: 'pumpitup') | No |
| `SYSTEM_PROMPT` | Override default AI prompt | No |

## Admin Panel

Access the admin panel by clicking "Admin_Access" in the footer. Default password is `pumpitup` (or set via `ADMIN_PASSWORD`).

Features:
- View all articles
- Create/Edit/Delete articles manually
- Customize AI system prompt (via environment variable)

## License

Not Financial Advice • DYOR

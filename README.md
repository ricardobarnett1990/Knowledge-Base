# Knowledge Base - Scorecard Builder

A full-stack scorecard and quiz application for lead generation and insights. Built with Next.js, Prisma, and SQLite.

## Features

- **Scorecard Builder** - Create interactive quizzes with multiple-choice questions, point-based scoring, and result ranges
- **Lead Capture** - Collect contact information before showing results
- **Analytics Dashboard** - Track leads, conversions, score tiers, and category performance with charts
- **Templates** - Start with pre-built scorecards or build from scratch
- **PDF-Style Reports** - Results pages with category breakdowns and personalized feedback
- **CSV Export** - Export lead data for external use

## Tech Stack

- **Framework**: Next.js 16 (App Router)
- **Language**: TypeScript
- **Database**: SQLite (via Prisma)
- **Styling**: Tailwind CSS
- **Charts**: Recharts
- **Icons**: Lucide React

## Quick Start

### 1. Install Dependencies

```bash
cd knowledge-base
npm install
```

### 2. Setup Database

```bash
# Push schema to database
npx prisma db push

# Seed with sample data
npx prisma db seed
```

### 3. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### 4. Default Login

No authentication required for single-user mode. You are automatically the admin.

## Project Structure

```
knowledge-base/
├── prisma/
│   ├── schema.prisma       # Database schema
│   └── seed.ts             # Sample data
├── src/
│   ├── app/
│   │   ├── page.tsx          # Dashboard
│   │   ├── builder/
│   │   │   └── page.tsx      # Scorecard builder
│   │   ├── quiz/
│   │   │   └── [slug]/
│   │   │       └── page.tsx  # Public quiz
│   │   ├── analytics/
│   │   │   └── page.tsx      # Analytics dashboard
│   │   ├── templates/
│   │   │   └── page.tsx      # Template gallery
│   │   ├── settings/
│   │   │   └── page.tsx      # App settings
│   │   ├── api/
│   │   │   ├── scorecards/
│   │   │   │   ├── route.ts
│   │   │   │   └── [id]/
│   │   │   │       └── route.ts
│   │   │   ├── responses/
│   │   │   │   └── route.ts
│   │   │   └── analytics/
│   │   │       └── route.ts
│   │   ├── layout.tsx
│   │   └── globals.css
│   ├── components/
│   ├── lib/
│   │   ├── db.ts             # Prisma client
│   │   └── utils.ts          # Utilities
│   └── types/
│       └── index.ts            # TypeScript types
├── package.json
├── tsconfig.json
├── tailwind.config.ts
└── .env
```

## Database Schema

- **Scorecard** - Quiz definitions with theme and settings
- **Question** - Individual questions with categories
- **Option** - Answer choices with point values
- **ResultRange** - Score ranges with titles and descriptions
- **Response** - Quiz completions with lead data and scores

## Adding Multi-User Support Later

The schema already includes `userId` fields. To add auth:

1. Install NextAuth.js: `npm install next-auth`
2. Add OAuth providers (Google, GitHub)
3. Update middleware to protect routes
4. Add subscription/plan fields to User model
5. Filter all queries by `userId`

No data migration needed - just wire up auth.

## Deployment

### Vercel (Recommended)

```bash
npm install -g vercel
vercel
```

### Self-Hosted

```bash
npm run build
npm start
```

## Environment Variables

```env
DATABASE_URL="file:./dev.db"
# Add later for auth:
# NEXTAUTH_SECRET="your-secret"
# NEXTAUTH_URL="http://localhost:3000"
# GOOGLE_CLIENT_ID="..."
# GOOGLE_CLIENT_SECRET="..."
```

## License

MIT


## WhatsApp Integration

The app can send scorecard results directly to users' WhatsApp in two ways:

### Option 1: wa.me Links (Default - Zero Config)
- No setup required
- Generates a WhatsApp link that pre-fills the user's results
- User clicks → WhatsApp opens → they tap send
- **Free forever**

### Option 2: WhatsApp Cloud API (Automatic)
For fully automated sending (no user action needed):

1. Go to [Meta Developers](https://developers.facebook.com/)
2. Create a Business app, add WhatsApp product
3. Get your **Phone Number ID** and **Access Token**
4. Add to `.env`:
```env
WHATSAPP_TOKEN="your_token"
WHATSAPP_PHONE_ID="your_phone_id"
```

**Pricing**: ~$0.005/message (Meta rate + provider markup) [^16^]
**First 1,000 conversations/month are free** [^12^]

### Lead Capture Fields
The quiz now collects:
- **Full Name** (required)
- **Email** (required) 
- **Phone Number** (required, with country code)
- **WhatsApp Consent** (optional checkbox)

All saved to the database for lead tracking and analytics.

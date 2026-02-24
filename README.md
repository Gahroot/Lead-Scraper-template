# PRESTYJ Lead Scraper

Hey! Welcome to the PRESTYJ Lead Scraper — a tool that helps you find local business leads with phone numbers, websites, social media links, and even decision-maker emails. Built with Next.js, TypeScript, and a clean modern UI so you can get up and running fast.

If you're here from the community, you already know the deal. If not, come hang out with us:
**[Join The PRESTYJ Blueprint on Skool](https://www.skool.com/the-prestyj-blueprint-7395/about)**

---

## What Does This Thing Do?

You give it a business type (like "plumbers") and a location (like "Austin, TX"), and it:

1. **Searches Google Places** and pulls back real business data — names, phone numbers, addresses, websites, ratings, reviews
2. **Finds their social media** — LinkedIn, Facebook, Instagram, Twitter/X, YouTube, TikTok (optional)
3. **Scores each lead 0–100** based on rating strength, review volume, website presence, social media activity, and more
4. **Discovers decision-maker emails** by scraping their website, looking for owner names, and generating email patterns (optional, thorough mode)
5. **Saves everything** to a local database so you can come back to it later
6. **Exports to CSV or JSON** so you can drop it into your CRM, spreadsheet, or whatever you use

---

## Getting Started (5 Minutes)

### 1. Clone the repo

```bash
git clone https://github.com/Gahroot/Lead-Scraper-template.git
cd Lead-Scraper-template
```

### 2. Install dependencies

You need [Node.js](https://nodejs.org/) (v18 or newer). Then run:

```bash
npm install
```

That's it. Everything else comes with it — the UI framework, the database, all of it.

### 3. Get a Google Places API key

This is the only external thing you need. It takes about 2 minutes:

1. Go to [Google Cloud Console](https://console.cloud.google.com/apis/credentials)
2. Create a project (or use an existing one)
3. Enable the **Places API (New)**
4. Create an API key
5. Copy it — you'll paste it into the app

If you get stuck, [Google's guide walks you through it step by step](https://developers.google.com/maps/documentation/places/web-service/get-api-key).

### 4. Start the app

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser. That's it — you're live.

### 5. Paste your API key

When the app opens, you'll see a sidebar on the left (or a menu button on mobile). Paste your Google Places API key there and hit "Save Key." It saves to your browser so you don't have to paste it every time.

---

## How To Use It

Once your API key is in:

1. **Type a business type** in the first box — "plumbers", "dentists", "restaurants", "roofing contractors", whatever you're looking for
2. **Type a location** in the second box — "Austin, TX", "Miami, FL", "Los Angeles, CA"
3. **Adjust the slider** if you want more or fewer results (up to 60)
4. **Check "Find social media links"** if you want LinkedIn, Facebook, Instagram, etc. (takes a bit longer since it visits each website)
5. **Click "Find Leads"** and watch the results come in

### Fast vs Thorough Mode

In the sidebar you'll see two modes:

- **Fast** — Gets leads and scores them. Quick and efficient.
- **Thorough** — Same as Fast, but also unlocks **Email Discovery**, which scrapes websites for owner names and generates decision-maker email patterns. Takes longer per lead, but gives you way more to work with.

### Lead Scores

Every lead gets scored 0–100 based on:

| Signal | Max Points |
|--------|-----------|
| Rating (4.5+ stars) | 25 |
| Review volume (100+) | 20 |
| Has a website | 15 |
| Social media presence | 20 |
| Business is operational | 10 |
| Service-based category | 10 |

- **Green (71–100)** — Strong lead, lots of signals
- **Yellow (41–70)** — Decent, worth a look
- **Red (0–40)** — Minimal online presence

Click "Lead Score Breakdown" below the results table to see exactly how each lead was scored.

### Exporting Your Leads

Hit **Download CSV** or **Download JSON** above the results table. The CSV drops right into Google Sheets or Excel. The JSON is great if you're feeding it into another tool or API.

### Search History

Every search auto-saves. You'll see them in the sidebar under "Search History." You can load any past search back up, delete individual ones, or clear them all.

---

## Project Structure

If you want to poke around or customize things:

```
├── app/
│   ├── layout.tsx          # Root layout, fonts, toaster
│   ├── page.tsx            # Main page — ties everything together
│   └── api/
│       ├── search/         # POST — full search pipeline
│       ├── enrich/         # POST — social media enrichment
│       ├── emails/         # POST — email discovery
│       └── history/        # GET/DELETE — search history
├── components/
│   ├── header.tsx          # App header with branding
│   ├── sidebar.tsx         # Settings panel (mobile + desktop)
│   ├── search-form.tsx     # Search inputs + submit
│   ├── results-table.tsx   # Lead results data table
│   ├── lead-score-badge.tsx # Color-coded score badge
│   ├── score-breakdown.tsx # Expandable score details
│   ├── search-history.tsx  # Past searches list
│   ├── api-key-setup.tsx   # API key input section
│   └── export-buttons.tsx  # CSV + JSON download
├── lib/
│   ├── scraper.ts          # Google Places API integration
│   ├── website-scraper.ts  # Social media link extraction
│   ├── email-discovery.ts  # Email finder (3-tier approach)
│   ├── lead-scorer.ts      # Scoring algorithm
│   ├── database.ts         # SQLite persistence
│   └── types.ts            # TypeScript interfaces
```

---

## Tech Stack

- **Next.js** + **TypeScript** — React framework with API routes
- **shadcn/ui** — Clean, accessible UI components
- **Tailwind CSS** — Styling
- **Lucide** — Icons
- **Framer Motion** — Animations
- **Cheerio** — HTML parsing (replaces BeautifulSoup from the Python version)
- **better-sqlite3** — Local database, zero config
- **Google Places API v1** — Business data source

---

## Common Questions

**Do I need to pay for the Google API?**
Google gives you $200/month in free credits, which covers thousands of searches. For most people, that's more than enough. You won't get charged unless you go way over.

**Can I deploy this?**
Yes — it works great on any Node.js host. If you deploy to a platform like Vercel or Railway, just set your API key as an environment variable. Note: the SQLite database is local, so for production you'd want to swap it for a hosted database.

**The email discovery is slow — is that normal?**
Yes. It visits each business's website and checks multiple pages (about, team, founder, etc.) for owner names. That takes time. Use Fast mode for quick searches and save Thorough mode for when you really need those emails.

**I found a bug / have an idea**
Open an issue on this repo or drop it in the Skool community. We're always improving this thing.

---

## Links

- [PRESTYJ](https://prestyj.com)
- [The PRESTYJ Blueprint — Skool Community](https://www.skool.com/the-prestyj-blueprint-7395/about)

---

Built by PRESTYJ. Go get those leads.

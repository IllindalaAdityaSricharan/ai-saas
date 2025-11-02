# DocuMind - AI Document Summarizer SaaS

A modern SaaS application built with Next.js that uses Claude AI to intelligently summarize documents. Features user authentication, subscription tiers, and priority processing for premium users.

## Features

- **AI-Powered Summarization**: Leverages Claude AI (Anthropic) for accurate document summaries
- **User Authentication**: Secure login/registration system with NextAuth.js
- **Subscription Tiers**:
  - Free tier: 10MB files, 10,000 characters
  - Premium tier: 20MB files, 50,000 characters, priority processing
- **File Support**: PDF and TXT file formats
- **Secure Payment**: Stripe integration for subscription management
- **Modern UI**: Beautiful, responsive interface built with Tailwind CSS and shadcn/ui components

## Tech Stack

- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **UI Components**: shadcn/ui
- **Database**: SQLite with Prisma ORM
- **Authentication**: NextAuth.js
- **AI**: Anthropic Claude API
- **Payments**: Stripe
- **File Processing**: pdf-parse, react-dropzone

## Setup Instructions

### Prerequisites

- Node.js 18+ installed
- npm or yarn package manager
- Anthropic API key
- Stripe account (for subscription features)

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd ai-saas
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file in the root directory:
```bash
cp .env.example .env
```

4. Configure environment variables in `.env`:
```
DATABASE_URL="file:./dev.db"
ANTHROPIC_API_KEY="your-anthropic-api-key"
NEXTAUTH_SECRET="your-nextauth-secret"
NEXTAUTH_URL="http://localhost:3000"
STRIPE_SECRET_KEY="your-stripe-secret-key"
STRIPE_PUBLISHABLE_KEY="your-stripe-publishable-key"
STRIPE_WEBHOOK_SECRET="your-stripe-webhook-secret"
STRIPE_PREMIUM_PRICE_ID="your-premium-price-id"
```

5. Generate Prisma client and setup database:
```bash
npx prisma generate
npx prisma db push
```

6. Run the development server:
```bash
npm run dev
```

7. Open [http://localhost:3000](http://localhost:3000) in your browser

## Getting API Keys

### Anthropic API Key
1. Sign up at [Anthropic Console](https://console.anthropic.com/)
2. Navigate to API Keys section
3. Create a new API key
4. Add to `.env` as `ANTHROPIC_API_KEY`

### Stripe Setup
1. Create account at [Stripe](https://stripe.com)
2. Get API keys from Dashboard > Developers > API keys
3. Create a product and price for Premium subscription
4. Add keys to `.env`
5. Set up webhook endpoint for `/api/webhooks`

### NextAuth Secret
Generate a random secret:
```bash
openssl rand -base64 32
```

## Project Structure

```
├── app/
│   ├── (auth)/          # Authentication pages (login, register)
│   ├── (dashboard)/     # Dashboard pages
│   ├── api/             # API routes
│   │   ├── auth/        # NextAuth routes
│   │   ├── documents/   # Document CRUD operations
│   │   ├── register/    # User registration
│   │   ├── subscribe/   # Stripe checkout
│   │   └── webhooks/    # Stripe webhooks
│   ├── globals.css      # Global styles
│   ├── layout.tsx       # Root layout
│   └── page.tsx         # Landing page
├── components/
│   ├── ui/              # Reusable UI components
│   └── providers/       # Context providers
├── lib/
│   ├── auth.ts          # NextAuth configuration
│   ├── claude.ts        # Claude AI client
│   └── db.ts            # Prisma client
├── prisma/
│   └── schema.prisma    # Database schema
├── utils/
│   ├── cn.ts            # Utility functions
│   └── document-processor.ts  # File processing
└── types/               # TypeScript type definitions
```

## Database Schema

The application uses three main models:

- **User**: Stores user credentials and profile
- **Subscription**: Manages user subscription tiers and Stripe data
- **Document**: Tracks uploaded documents and their summaries

## Features Breakdown

### Document Upload & Processing
1. User uploads PDF or TXT file via drag-and-drop interface
2. File is validated based on user's subscription tier
3. File is saved to server and record created in database
4. Text is extracted from document
5. Claude AI generates comprehensive summary
6. Summary is stored and displayed to user

### Subscription Management
- Free users get basic features with limits
- Premium users ($9.99/month) get enhanced features
- Stripe handles all payment processing
- Webhooks update subscription status in real-time

### Authentication
- Secure credential-based authentication
- Password hashing with bcrypt
- Session management with JWT
- Protected routes and API endpoints

## API Endpoints

### Authentication
- `POST /api/register` - Register new user
- `POST /api/auth/signin` - Sign in user

### Documents
- `GET /api/documents` - List user's documents
- `POST /api/documents` - Upload new document
- `GET /api/documents/[id]` - Get specific document

### Subscriptions
- `POST /api/subscribe` - Create Stripe checkout session
- `POST /api/webhooks` - Handle Stripe webhooks

## Deployment

### Vercel (Recommended)
1. Push code to GitHub
2. Import project in Vercel
3. Add environment variables
4. Deploy

### Other Platforms
Compatible with any platform supporting Next.js:
- AWS Amplify
- Netlify
- Railway
- Render

## Development

```bash
# Start development server
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Run linter
npm run lint
```

## Security Considerations

- All passwords are hashed using bcrypt
- API routes are protected with session authentication
- File uploads are validated for type and size
- Stripe webhooks are verified with signatures
- Environment variables for sensitive data

## Future Enhancements

- [ ] Support for more file formats (DOCX, etc.)
- [ ] Batch document processing
- [ ] Document sharing capabilities
- [ ] Advanced summary customization
- [ ] Export summaries to various formats
- [ ] Team collaboration features
- [ ] Usage analytics dashboard

## License

MIT License - see LICENSE file for details

## Support

For issues or questions, please open an issue on GitHub.

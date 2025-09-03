# MarketRemix

Turn validation into launch-ready business models, faster.

## Overview

MarketRemix is a tool for solo founders to create and share market-validated project outlines and adapt business model components. It provides pre-structured templates for organizing market validation data, an interactive idea showcase, value proposition A/B testing, and curated sets of proven business model elements.

## Features

### Validation Report Templates

Pre-structured templates for organizing market validation data, including sections for user interview summaries, survey results analysis, and competitor landscapes.

### Interactive Idea Showcase

A web-based tool where founders can input key validation metrics (e.g., target audience size, problem severity, willingness to pay) to generate a visually appealing, shareable project overview.

### Value Proposition A/B Testing

A lightweight system for defining and tracking variations of core messaging or feature USPs to gauge market reception and optimize the value proposition.

### Remix Business Model Components

Curated sets of proven business model elements (e.g., pricing tiers, user onboarding flows, monetization strategies) that can be mixed and matched, sourced from successful projects.

## Business Model

MarketRemix uses a micro-transactions model:
- Pay-per-report generation ($5)
- Unlock premium remix components ($10/set)

## Tech Stack

- **Frontend**: Next.js with React 18
- **Styling**: Tailwind CSS with custom design system
- **Blockchain**: Base chain integration via viem/wagmi
- **Authentication**: Farcaster integration
- **Data Storage**: Upstash Redis
- **Payment Processing**: Base blockchain micro-transactions

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn
- Upstash Redis account
- Base blockchain wallet

### Installation

1. Clone the repository:
```bash
git clone https://github.com/vistara-apps/marketremix-a47b-17568635.git
cd marketremix-a47b-17568635
```

2. Install dependencies:
```bash
npm install
# or
yarn install
```

3. Set up environment variables:
```
UPSTASH_REDIS_REST_URL=your_redis_url
UPSTASH_REDIS_REST_TOKEN=your_redis_token
NEXT_PUBLIC_WALLET_CONNECT_PROJECT_ID=your_wallet_connect_id
```

4. Run the development server:
```bash
npm run dev
# or
yarn dev
```

5. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

```
marketremix/
├── app/                  # Next.js app router
│   ├── api/              # API routes
│   ├── components/       # Component showcase page
│   ├── projects/         # Project pages
│   ├── showcase/         # Showcase pages
│   ├── templates/        # Templates page
│   ├── layout.js         # Root layout
│   └── page.js           # Home page
├── components/           # React components
│   ├── ABTestInput.jsx   # A/B testing component
│   ├── AppShell.jsx      # Layout wrapper
│   ├── ErrorBoundary.jsx # Error handling
│   ├── Onboarding.jsx    # User onboarding
│   ├── ProjectList.jsx   # Project listing
│   ├── RemixSelector.jsx # Business model component selector
│   ├── ShowcaseCard.jsx  # Project showcase card
│   └── ValidationForm.jsx # Validation data form
├── lib/                  # Utility functions
│   ├── contracts.js      # Blockchain contract definitions
│   └── errorHandler.js   # Error handling utilities
├── public/               # Static assets
└── docs/                 # Documentation
    └── api.md            # API documentation
```

## API Documentation

See [API Documentation](docs/api.md) for detailed information about the API endpoints.

## Data Model

### User Entity
- userId
- farcasterId
- email (optional)
- paymentHistory

### Project Entity
- projectId
- userId
- ideaName
- validationData
- showcaseUrl
- businessModelComponents

### ValidationTemplate Entity
- templateId
- name
- sections
- schema

### BusinessModelComponent Entity
- componentId
- name
- type
- description
- usageExamples
- metaData

## User Flows

### Onboarding & First Project Creation
1. User connects Farcaster ID
2. User selects a Validation Report Template
3. User inputs initial validation data into the template
4. User generates a shareable project overview

### Business Model Remix
1. User navigates to the Remix Components section
2. User selects a component category (e.g., Pricing Tiers)
3. User previews available pre-validated components
4. User selects a component, potentially making a micro-transaction
5. Selected component is added to the user's project overview

## Design System

MarketRemix follows a consistent design system with:

### Layout
- Grid: 12-col fluid, 24px gutter
- Container: max-w-7xl px-6

### Colors
- Background: hsl(210 40% 96%)
- Accent: hsl(220 80% 50%)
- Primary: hsl(220 4% 28%)
- Surface: hsl(0 0% 100%)

### Typography
- Body: text-base leading-7
- Display: text-4xl font-bold

### Components
- AppShell
- ValidationForm
- ShowcaseCard
- ABTestInput
- RemixSelector

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License.

## Acknowledgements

- [Next.js](https://nextjs.org/)
- [Tailwind CSS](https://tailwindcss.com/)
- [Upstash Redis](https://upstash.com/)
- [Base Blockchain](https://base.org/)
- [Farcaster](https://www.farcaster.xyz/)


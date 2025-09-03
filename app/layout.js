'use client';

import { Inter } from 'next/font/google';
import './globals.css';
import { WagmiConfig, createConfig } from 'wagmi';
import { base } from 'viem/chains';
import { createPublicClient, http } from 'viem';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import ErrorBoundary, { DefaultErrorFallback } from '../components/ErrorBoundary';

const inter = Inter({ subsets: ['latin'] });

// Create wagmi config
const config = createConfig({
  autoConnect: true,
  publicClient: createPublicClient({
    chain: base,
    transport: http(),
  }),
});

// Create React Query client
const queryClient = new QueryClient();

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <title>MarketRemix - Turn validation into launch-ready business models</title>
        <meta name="description" content="A tool for solo founders to create and share market-validated project outlines and adapt business model components." />
      </head>
      <body className={`${inter.className} bg-bg min-h-screen`}>
        <WagmiConfig config={config}>
          <QueryClientProvider client={queryClient}>
            <ErrorBoundary fallback={DefaultErrorFallback}>
              {children}
            </ErrorBoundary>
          </QueryClientProvider>
        </WagmiConfig>
      </body>
    </html>
  );
}


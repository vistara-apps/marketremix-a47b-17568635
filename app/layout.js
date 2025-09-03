import { Providers } from './providers';
import './globals.css';

export const metadata = {
  title: 'MarketRemix',
  description: 'Turn validation into launch-ready business models, faster.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
  
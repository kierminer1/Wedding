import './globals.css';
import type { ReactNode } from 'react';

export const metadata = {
  title: 'Wedding Logistics Brain',
  description: 'Plan tasks, budget, logistics, and risks for a farm wedding.'
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

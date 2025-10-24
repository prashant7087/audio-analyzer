// File: src/app/layout.js

import './globals.css'; // THIS IS THE LINE THAT LOADS YOUR STYLES
import { Inter } from 'next/font/google';

const inter = Inter({ subsets: ['latin'] });

export const metadata = {
  title: 'Audio Analyzer',
  description: 'Analyze your audio files',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className={inter.className}>{children}</body>
    </html>
  );
}
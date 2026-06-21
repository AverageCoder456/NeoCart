import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import './globals.css';
import { AuthProvider } from '@/context/AuthContext';
import { CartProvider } from '@/context/CartContext';
import { UIProvider } from '@/context/UIContext';
import Header from '@/components/Header';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: 'NeoCart | Futuristic Personalized Shopping Engine',
  description: 'Step into the future of e-commerce. NeoCart offers personalized recommendations, real-time tracking, and a smart cyberpunk shopping interface.',
  keywords: ['neocart', 'futuristic shopping', 'personalization', 'cyberpunk store', 'smart e-commerce'],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased dark`}
    >
      <body className="min-h-full flex flex-col bg-cyber-bg cyber-grid">
        <AuthProvider>
          <UIProvider>
            <CartProvider>
              <Header />
              <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 md:p-8">
                {children}
              </main>
              {/* Footer */}
              <footer className="w-full border-t border-slate-800/40 py-6 text-center text-xs text-slate-500 bg-slate-950/20 backdrop-blur-md mt-10">
                <p>&copy; {new Date().getFullYear()} NeoCart Systems. Powered by Agentic Intelligence.</p>
              </footer>
            </CartProvider>
          </UIProvider>
        </AuthProvider>
      </body>
    </html>
  );
}

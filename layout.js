import './globals.css';
import { Bricolage_Grotesque } from 'next/font/google';
import Link from 'next/link';
const font = Bricolage_Grotesque({ subsets: ['latin'], variable: '--font' });
export const metadata = { title: 'SocietySync · IITD', description: 'Every IITD society event in one place.' };
export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className={font.variable}>
        <nav>
          <Link href="/" className="logo">SocietySync</Link>
          <Link href="/">Events</Link>
          <Link href="/my">My calendar</Link>
          <Link href="/admin">Club admin</Link>
          <Link href="/login">Sign in</Link>
        </nav>
        <main>{children}</main>
      </body>
    </html>
  );
}

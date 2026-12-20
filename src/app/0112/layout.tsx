import { Playfair_Display, Plus_Jakarta_Sans } from 'next/font/google';

const playfair = Playfair_Display({
  subsets: ['latin', 'latin-ext'],
  weight: ['400', '500', '600', '700'],
  style: ['normal', 'italic'],
  variable: '--font-private-serif',
  display: 'swap',
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin', 'latin-ext'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-private-sans',
  display: 'swap',
});

export default function PrivatePageLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div
      className={`${playfair.variable} ${plusJakarta.variable} font-[family-name:var(--font-private-sans)] min-h-[100dvh] w-full overflow-x-hidden bg-[#0D0507] text-[#FFF5F5]`}
    >
      {children}
    </div>
  );
}

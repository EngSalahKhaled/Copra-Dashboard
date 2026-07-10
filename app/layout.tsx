import './global.css';
import Providers from './providers';

export const metadata = {
  title: 'نماء ERP - منصة إدارة الأعمال المتكاملة',
  description: 'منصة نماء لإدارة الشركات والمؤسسات',
  icons: {
    icon: '/cobra_logo.png'
  }
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ar" dir="rtl" className="light" style={{ colorScheme: 'light' }} suppressHydrationWarning>
      <body suppressHydrationWarning>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}

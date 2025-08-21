import './globals.css';

export const metadata = {
  title: 'Review Manager',
  description: 'AI-powered review manager with human touch',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

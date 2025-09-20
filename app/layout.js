import { AuthProvider } from './contexts/AuthContext';
import Nav from '../components/Nav';
import './globals.css'; 
import { config } from '@fortawesome/fontawesome-svg-core';
import '@fortawesome/fontawesome-svg-core/styles.css';
config.autoAddCss = false;

export const metadata = {
  title: 'SheinReview - Find the best Shein products',
  description: 'Read authentic reviews and make informed purchasing decisions for Shein products',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <AuthProvider>
          <Nav />
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}
// app/layout.tsx
import React from 'react';
import './globals.css';
import { UserProvider } from './contextapi/user'

export const metadata = {
  title: 'Chat App'
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <UserProvider>
          {children}
        </UserProvider>
      </body>
    </html>
  );
}

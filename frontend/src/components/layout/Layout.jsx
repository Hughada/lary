import React from 'react';
import { Header } from './Header';
import { Footer } from './Footer';
import { CartDrawer } from '../cart/CartDrawer';
import { WhatsAppButton } from '../common/WhatsAppButton';

export const Layout = ({ children }) => {
  return (
    <div className="min-h-screen flex flex-col" data-testid="layout">
      <Header />
      <main className="flex-1">
        {children}
      </main>
      <Footer />
      <CartDrawer />
      <WhatsAppButton />
    </div>
  );
};

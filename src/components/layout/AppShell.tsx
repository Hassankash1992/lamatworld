'use client';

import React from 'react';
import Sidebar from './Sidebar';
import TopBar from './TopBar';
import NotificationsModal from './NotificationsModal';
import CommandPaletteHQ from '@/components/ui/CommandPaletteHQ';
import ChatWidget from '@/components/chat/ChatWidget';
import '@/styles/components/AppShell.css';

interface AppShellProps {
  children: React.ReactNode;
}

export default function AppShell({ children }: AppShellProps) {
  return (
    <div className="app-shell">
      <Sidebar />
      <div className="app-shell__main">
        <TopBar />
        <main className="app-shell__content">
          {children}
        </main>
      </div>
      <NotificationsModal />
      <CommandPaletteHQ />
      <ChatWidget />
    </div>
  );
}

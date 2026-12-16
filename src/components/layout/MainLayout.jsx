import React from 'react';
import { Outlet } from 'react-router-dom';
import TopBar from './TopBar';
import BottomNav from './BottomNav';

// Rahmen der drei Hauptbereiche. Der Inhalt scrollt, Kopf und Navigation bleiben stehen.
export default function MainLayout() {
  return (
    <div className="flex flex-col bg-background" style={{ height: '100dvh' }}>
      <TopBar />
      <main className="flex min-h-0 flex-1 flex-col"><Outlet /></main>
      <BottomNav />
    </div>
  );
}

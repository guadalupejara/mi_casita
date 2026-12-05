'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { UserProfile, Note } from '../Types/types';
import DashHome from '../components/dashBoardViews/dashHome'
import Settings from '../components/dashBoardViews/settings'
import DarkTransparentCard from '../components/common/darkTransparentCard';
import StickyNotesBoard from './stickyNotesBoard';
import TopNavBar from '../components/navbar/topNavBar';

interface DashboardPageProps {
  userProfile: UserProfile;
  notes: Note[];
  setNotes: React.Dispatch<React.SetStateAction<Note[]>>;
  reloadUserProfile: () => Promise<void>;
}

const DashboardPage: React.FC<DashboardPageProps> = ({ userProfile, reloadUserProfile, notes, setNotes }) => {
  // In the future this URL will come from Firebase
  const [backgroundImageUrl, setBackgroundImageUrl] = useState<string | null>(null);
    const router = useRouter();
  // The side nav (rendered in _app) navigates with /dashboard?view=settings etc.
  const view: 'home' | 'settings' | 'stickyNotesBoard' =
    router.query.view === 'settings' || router.query.view === 'stickyNotesBoard'
      ? router.query.view
      : 'home';

  useEffect(() => {
    const fetchBackgroundImage = async () => {
      const simulatedURL = 'bird.jpg'// Replace with dynamic URL from backend
      setBackgroundImageUrl(simulatedURL);
    };

    fetchBackgroundImage();
  }, []);


const renderView = () => {
    switch (view) {
      case 'home':
        return <DashHome userProfile={userProfile} />;
      case 'stickyNotesBoard':
        return <StickyNotesBoard userProfile={userProfile} notes={notes} setNotes={setNotes}/>;
      case 'settings':
        return <Settings userProfile={userProfile} reloadUserProfile={reloadUserProfile}/>;
      default:
        return null;
    }
  };

  return (
     <div
      className="w-screen min-h-screen bg-cover bg-center flex items-center justify-center transition-all duration-500"
      style={{
        backgroundImage: backgroundImageUrl ? `url(${backgroundImageUrl})` : undefined,
        backgroundColor: backgroundImageUrl ? undefined : '#111827',
      }}
    >
         <TopNavBar />
      <div className='w-[90%] max-w-6xl h-[80%]'>
      <DarkTransparentCard>{router.isReady ? renderView() : null}</DarkTransparentCard>
      </div>
    </div>
  );
};

export default DashboardPage;
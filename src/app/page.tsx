'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from '@/lib/auth-client';

export default function Home() {
  const { data: session, isPending } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (!isPending && !session) {
      router.replace('/login');
    }
  }, [session, isPending, router]);

  if (isPending) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center">
        <div className="text-white">Loading...</div>
      </div>
    );
  }

  if (!session) {
    return null;
  }

  return (
    <div className="min-h-screen bg-[#0a0a0a]">
      {/* Header */}
      <header className="border-b border-[#262626] bg-[#141414]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <h1 className="text-xl font-bold text-white">Mission: Mars</h1>
            <div className="flex items-center gap-4">
              <span className="text-[#a3a3a3]">{session.user.email}</span>
              <button
                onClick={() => {
                  authClient.signOut();
                  router.replace('/login');
                }}
                className="text-[#a3a3a3] hover:text-white transition-colors"
              >
                Sign Out
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-[#141414] border border-[#262626] rounded-lg p-8">
          <h2 className="text-2xl font-bold text-white mb-4">Welcome to Mission Control</h2>
          <p className="text-[#a3a3a3] mb-6">
            Prepare your spacecraft and plan your journey to Mars. Your adventure begins here.
          </p>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-[#1f1f1f] border border-[#262626] rounded-lg p-6">
              <h3 className="text-white font-semibold mb-2">Research Points</h3>
              <p className="text-3xl font-bold text-[#3b82f6]">0</p>
            </div>
            
            <div className="bg-[#1f1f1f] border border-[#262626] rounded-lg p-6">
              <h3 className="text-white font-semibold mb-2">Missions Completed</h3>
              <p className="text-3xl font-bold text-[#10b981]">0</p>
            </div>
            
            <div className="bg-[#1f1f1f] border border-[#262626] rounded-lg p-6">
              <h3 className="text-white font-semibold mb-2">Distance Traveled</h3>
              <p className="text-3xl font-bold text-[#f59e0b]">0 km</p>
            </div>
          </div>

          <div className="mt-8">
            <button className="bg-[#3b82f6] hover:bg-[#2563eb] text-white font-medium px-6 py-3 rounded-lg transition-colors">
              Plan New Mission
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}

import { authClient } from '@/lib/auth-client';

'use client';

import { useEffect, useState } from 'react';
import { setupDiscord, isDiscord } from '@/lib/discord';

export default function DiscordProvider({ children }: { children: React.ReactNode }) {
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    const init = async () => {
      if (isDiscord()) {
        try {
          await setupDiscord();
          console.log("Discord Activity initialized!");
          setIsReady(true);
        } catch (error) {
          console.error("Failed to initialize Discord SDK:", error);
        }
      } else {
        // Not running in Discord, just proceed
        setIsReady(true);
      }
    };

    init();
  }, []);

  if (!isReady) {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-background text-foreground">
        <div className="text-xl animate-pulse">Loading Activity...</div>
      </div>
    );
  }

  return <>{children}</>;
}

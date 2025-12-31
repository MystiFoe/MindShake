
import { useState, useEffect } from 'react';

export function useOnboarding() {
  const [hasSeenOnboarding, setHasSeenOnboarding] = useState<boolean>(true);
  const [isInitializing, setIsInitializing] = useState(true);
  
  useEffect(() => {
    const seen = localStorage.getItem('onboarding_complete');
    setHasSeenOnboarding(seen === 'true');
    setIsInitializing(false);
  }, []);

  const completeOnboarding = () => {
    localStorage.setItem('onboarding_complete', 'true');
    setHasSeenOnboarding(true);
    // Note: In a production environment, we would also call 
    // apiClient.updateUserProfile({ onboarding_complete: true })
  };

  return { hasSeenOnboarding, completeOnboarding, isInitializing };
}

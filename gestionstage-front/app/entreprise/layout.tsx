'use client';

import UnifiedLayout from '@/components/shared/layout/UnifiedLayout';
import { useState, useEffect } from 'react';
import { apiFetch, getAvatarUrl } from '@/lib/api';

export default function EntrepriseLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const res = await apiFetch('/profil');
        if (res.ok) {
          const data = await res.json();
          setUser(data.data || data);
        }
      } catch (e) {
        console.error('Failed to fetch user profile:', e);
      }
    };
    fetchUser();
  }, []);

  return (
    <UnifiedLayout 
      role="entreprise" 
      userName={user?.nom || 'Entreprise'} 
      userRoleLabel="Espace Recruteur"
      userAvatar={getAvatarUrl(user?.nom || 'Entreprise', user?.photo)}
    >
      {children}
    </UnifiedLayout>
  );
}

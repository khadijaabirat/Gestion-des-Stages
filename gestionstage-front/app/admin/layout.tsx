import { getAvatarUrl } from '@/lib/api';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Espace Admin - NexusIntern',
  description: 'Centre de contrôle global de StageConnect',
};

import UnifiedLayout from '@/components/shared/layout/UnifiedLayout';

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <UnifiedLayout 
      role="admin" 
      userName="Admin System" 
      userRoleLabel="Administrateur"
      userAvatar={getAvatarUrl('Administration')}
    >
      {children}
    </UnifiedLayout>
  );
}

'use client';

import { useState } from 'react';
import { getAvatarUrl } from '@/lib/api';

export default function Avatar({ name, photo, className }: { name: string; photo?: string | null; className?: string }) {
  const [failed, setFailed] = useState<string | null>(null);
  return <img alt="" loading="lazy" decoding="async" width={56} height={56} className={className}
    src={getAvatarUrl(name, failed === photo ? null : photo)}
    onError={() => { if (photo) setFailed(photo); }}/>;
}

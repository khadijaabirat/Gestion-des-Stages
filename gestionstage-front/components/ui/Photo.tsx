import photos from '@/lib/photos.json';
import type { Subject } from '@/lib/imagery';

type Props = { subject: Subject; alt: string; className?: string };
const palette: Record<Subject, string> = {
  mobile: '#4e5a91', hardware: '#193553', illustration: '#a8345e', audit: '#22496b',
  product: '#5644d0', hr: '#a53646', industrial: '#3f4463', analysis: '#1e4852',
  web: '#5248c3', data: '#253875', design: '#b03953', finance: '#173e56',
  events: '#963657', people: '#804165', industry: '#334779', marketing: '#9a432d',
  sales: '#303978', studio: '#5644d0', team: '#494685', meeting: '#414d86',
};

export default function Photo({ subject, alt, className = '' }: Props) {
  if ((photos as string[]).includes(subject)) {
    return <img src={'/photos/' + subject + '.webp'} alt={alt} width="960" height="640"
      decoding="async" loading="lazy" className={'absolute inset-0 w-full h-full object-cover ' + className}/>;
  }
  return <div aria-hidden="true" className={'photo-art ' + className}
    style={{backgroundColor: palette[subject]}}>
    <svg viewBox="0 0 640 360" preserveAspectRatio="xMidYMid slice" width="100%" height="100%">
      {Array.from({length: 26}, (_, i) => <ellipse key={i} cx="375" cy="174" rx={98+i*7} ry={48+i*6}
        transform={'rotate(' + (subject.length*15+i*4) + ' 375 174)'} fill="none" stroke="white" strokeOpacity=".4"/>)}
      <circle cx="205" cy="135" r="22" fill="#ffb4a3"/>
    </svg>
  </div>;
}

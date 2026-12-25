import PublicProfileContent from '@/components/profile/PublicProfileContent';

export default function Profile({params}:{params:{id:string}}) {
  return <PublicProfileContent userId={params.id} basePath="admin"/>;
}

'use client';

import {useEffect,useState} from 'react';
import Link from 'next/link';
import {ArrowRight,ArrowUpRight,Inbox,LucideIcon} from 'lucide-react';
import {apiFetch} from '@/lib/api';
import styles from './Overview.module.css';

export function useOverview<T>(...paths:string[]) {
  const request=JSON.stringify(paths);
  const [data,setData]=useState<T>();
  const [failed,setFailed]=useState(false);
  const [loading,setLoading]=useState(true);
  const [attempt,retry]=useState(0);
  useEffect(()=>{
    const controller=new AbortController();
    setLoading(true);
    setFailed(false);
    Promise.all(JSON.parse(request).map(async(path:string)=>{
      const res=await apiFetch(path,{signal:controller.signal});
      if(!res.ok) throw new Error();
      return res.json();
    })).then(rows=>{if(!controller.signal.aborted)setData(rows as T);})
      .catch(()=>{if(!controller.signal.aborted)setFailed(true);})
      .finally(()=>{if(!controller.signal.aborted)setLoading(false);});
    return ()=>controller.abort();
  },[request,attempt]);
  const placeholder=failed?<div className="quiet" role="alert">
    <p>Impossible de charger les données.</p><button className="action" onClick={()=>retry(n=>n+1)}>Réessayer</button>
  </div>:<main className={styles.skeleton} role="status">
    <div><span className="sr-only">Chargement du tableau de bord…</span></div>
    <div className="metrics" aria-hidden="true"><i/><i/><i/><i/></div>
    <div className="dash-grid" aria-hidden="true"><i/><i/></div>
  </main>;
  return {data,failed,loading,placeholder,refresh:()=>retry(n=>n+1)};
}

type Metric=[string,number,LucideIcon,string];

export function Overview({title,caption,action,href,metrics,children}:{
  title:string;caption:string;action:string;href:string;metrics:Metric[];children:React.ReactNode
}) {
  return <main className={'dash '+styles.board}>
    <div className="dash-heading"><div><h1>{title}</h1><p>{caption}</p></div>
      <Link className="action" href={href}>{action}<ArrowRight size={18}/></Link>
    </div>
    <div className="metrics">{metrics.map(([label,value,Icon,link],index)=>
      <Link className="sheet" href={link} key={label}>
        <div className={['mint','peach','lilac','gold'][index]}><Icon size={21} aria-hidden/></div><ArrowUpRight size={17} aria-hidden/>
        <strong>{value.toLocaleString('fr-FR')}</strong><span>{label}</span>
      </Link>)}</div>
    <div className="dash-grid">{children}</div>
  </main>;
}

export function Panel({title,href,children}:{title:string;href?:string;children:React.ReactNode}) {
  return <section className="sheet panel">
    <div className="shelf-title"><h2>{title}</h2>{href && <Link href={href} aria-label={'Voir tout · '+title}>Voir tout <ArrowRight size={16}/></Link>}</div>
    {children}
  </section>;
}

export function Empty({children}:{children:React.ReactNode}) {
  return <div className="quiet"><Inbox size={27}/><p>{children}</p></div>;
}

const labels:Record<string,string>={en_attente:'En attente',accepte:'Acceptée',refuse:'Refusée',annule:'Annulée',published:'Publiée',draft:'Brouillon',closed:'Clôturée',expired:'Expirée'};
const tones:Record<string,string>={published:'mint',accepte:'mint',refuse:'rose',annule:'lilac',closed:'lilac',expired:'peach',draft:'blue'};

export function Row({title,subtitle,status,href}:{title:string;subtitle:string;status:string;href:string}) {
  return <Link className="dash-row" href={href}>
    <div><strong>{title}</strong><small>{subtitle}</small></div>
    <span className={tones[status]||'gold'}>{labels[status]||status}</span>
  </Link>;
}

const percent=new Intl.NumberFormat('fr-FR',{style:'percent',maximumFractionDigits:1});

export function Bars({values,total}:{values:[string,number][];total:number}) {
  return <ul className={styles.rates}>{values.map(([label,count])=><li key={label}>
    <div>{label}<b>{count.toLocaleString('fr-FR')} {total>0&&<small>· {percent.format(count/total)}</small>}</b></div>
    <div className={styles.track} aria-hidden><span style={{width:(total?count*100/total:0)+'%'}}/></div>
  </li>)}</ul>;
}

type Breakdown={pending:number;accepted:number;declined:number;cancelled:number};

export function Decisions({pending,accepted,declined,cancelled}:Breakdown) {
  const [active,setActive]=useState<number|null>(null);
  const counts=[
    {label:'En attente',value:pending,color:'#ed8446'},
    {label:'Acceptées',value:accepted,color:'#168575'},
    {label:'Refusées',value:declined,color:'#ca6075'},
    {label:'Annulées',value:cancelled,color:'#9481c6'}
  ];
  const total=counts.reduce((n,row)=>n+Number(row.value),0);
  if(!total) return <Empty>La répartition par statut sera disponible dès la première candidature.</Empty>;
  const selected=active===null?null:counts[active];
  let offset=0;
  return <div className={styles.split}>
    <div className={styles.ring} aria-hidden>
      <svg viewBox="0 0 120 120" fill="none">
        {counts.map(({label,value,color},index)=>{
          if(!value) return null;
          const length=value*100/total;
          const start=offset;
          offset+=length;
          const gap=length===100?0:Math.min(.8,length/10);
          return <circle key={label} cx={60} cy={60} r={51} pathLength={100}
            strokeDasharray={`${length-gap} 100`} strokeDashoffset={-start-gap/2}
            stroke={color} strokeWidth={active===index?15:11} opacity={selected && active!==index ? 0.3 : 1}/>;
        })}
      </svg>
      <div>
        <strong>{selected?percent.format(selected.value/total):total.toLocaleString('fr-FR')}</strong>
        <small>{selected?.label||(total===1?'candidature':'candidatures')}</small>
      </div>
    </div>
    <div className={styles.key} role="group" aria-label="Mettre en évidence un statut">
      <span className="sr-only">Total des candidatures : {total}</span>
      {counts.map(({label,value,color},index)=>
        <button type="button" key={label} aria-pressed={active===index}
          onClick={()=>setActive(active===index?null:index)}>
          <i style={{backgroundColor:color}} aria-hidden/>{label}
          <strong>{value.toLocaleString('fr-FR')}</strong><small>{percent.format(value/total)}</small>
        </button>)}
    </div>
  </div>;
}

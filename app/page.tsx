import {Suspense} from 'react';
import RaffleClient,{type RaffleState} from './raffle-client';

export const dynamic='force-dynamic';

async function getRaffleState():Promise<RaffleState>{
  const url=process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key=process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if(!url||!key)throw new Error('Falta configurar Supabase.');

  const response=await fetch(`${url}/rest/v1/rpc/raffle_state`,{
    method:'POST',
    headers:{apikey:key,Authorization:`Bearer ${key}`,'Content-Type':'application/json'},
    body:'{}',
    cache:'no-store',
  });
  if(!response.ok)throw new Error('No se pudo cargar el sorteo.');
  return response.json();
}

function NumberGridSkeleton(){
  return <main className="mx-auto max-w-3xl space-y-6 p-5 sm:p-10"><header><p className="text-sm tracking-widest text-emerald-400">SORTEO DIGITAL</p><h1 className="text-4xl font-bold">Sorteo Sindicato SUPCAPRA</h1><p className="text-slate-400">Elegí un número del 00 al 99.</p></header><section aria-live="polite" aria-busy="true" aria-label="Cargando números" className="rounded-2xl bg-slate-800 p-5"><div className="flex items-center justify-between"><span className="skeleton h-5 w-36 rounded"/><span className="skeleton h-5 w-12 rounded"/></div><div className="skeleton my-4 h-2 w-full rounded-full"/><div className="grid grid-cols-5 gap-2 sm:grid-cols-10">{Array.from({length:30},(_,i)=><span key={i} aria-hidden="true" className="skeleton aspect-square rounded-md"/>)}</div><span className="sr-only">Cargando números vendidos…</span></section></main>;
}

async function Raffle(){
  const state=await getRaffleState();
  return <RaffleClient initialState={state}/>;
}

export default function Page(){
  return <Suspense fallback={<NumberGridSkeleton/>}><Raffle/></Suspense>;
}

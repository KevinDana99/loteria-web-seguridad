'use client';
import {useEffect,useRef,useState} from 'react';
import {createClient} from '@supabase/supabase-js';

const TOTAL_NUMBERS = 100;
const LOAD_FRACTION = 0.3;
const NUMBERS_PER_LOAD = Math.ceil(TOTAL_NUMBERS * LOAD_FRACTION);

export type RaffleState={id:string,numbers:number[],winner:number|null};

export default function RaffleClient({initialState}:{initialState:RaffleState}){
const [db]=useState(()=>createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!,process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!));
const [state,S]=useState<RaffleState>(initialState),[selected,N]=useState<number|null>(null),[name,A]=useState(''),[contact,C]=useState(''),[msg,M]=useState(''),[busy,B]=useState(false),[spin,T]=useState<number|null>(null),[email,E]=useState('');
const [buyerInfo,setBuyerInfo]=useState<{number:number,name:string,contact:string}|null>(null);
const [notification,setNotification]=useState<string|null>(null);
const [isAdmin,setIsAdmin]=useState(false);
const [visibleNumbers,setVisibleNumbers]=useState(NUMBERS_PER_LOAD);
const [observerReady,setObserverReady]=useState(false);
const loadMoreRef=useRef<HTMLDivElement | null>(null);
async function refresh(){const {data,error}=await db.rpc('raffle_state');if(!error)S(data)}
useEffect(()=>{refresh();const t=setInterval(refresh,3000);return()=>clearInterval(t)},[]);
useEffect(()=>{
  if(!notification)return;
  const timer=window.setTimeout(()=>setNotification(null),3500);
  return()=>window.clearTimeout(timer);
},[notification]);
useEffect(()=>{
  const checkAdmin=async(hasSession:boolean)=>{
    if(!hasSession){setIsAdmin(false);return;}
    const {data,error}=await db.rpc('is_admin');
    setIsAdmin(!error&&data===true);
  };

  db.auth.getSession().then(({data})=>checkAdmin(Boolean(data.session)));
  const {data:{subscription}}=db.auth.onAuthStateChange((_event,session)=>{
    window.setTimeout(()=>checkAdmin(Boolean(session)),0);
  });

  return()=>subscription.unsubscribe();
},[db]);
useEffect(()=>{
  const enableObserver=()=>setObserverReady(true);
  window.addEventListener('scroll',enableObserver,{once:true,passive:true});
  window.addEventListener('wheel',enableObserver,{once:true,passive:true});
  window.addEventListener('touchmove',enableObserver,{once:true,passive:true});
  return()=>{
    window.removeEventListener('scroll',enableObserver);
    window.removeEventListener('wheel',enableObserver);
    window.removeEventListener('touchmove',enableObserver);
  };
},[]);
useEffect(()=>{
  const target=loadMoreRef.current;
  if(!observerReady||!target||visibleNumbers>=TOTAL_NUMBERS)return;

  const observer=new IntersectionObserver(([entry])=>{
    if(entry.isIntersecting){
      setVisibleNumbers(current=>Math.min(current+NUMBERS_PER_LOAD,TOTAL_NUMBERS));
    }
  },{rootMargin:'200px 0px'});

  observer.observe(target);
  return()=>observer.disconnect();
},[observerReady,visibleNumbers]);
useEffect(()=>{
  if(selected===null&&!buyerInfo)return;
  const previousOverflow=document.body.style.overflow;
  const closeOnEscape=(event:KeyboardEvent)=>{
    if(event.key==='Escape'&&!busy){N(null);setBuyerInfo(null);A('');C('');}
  };

  document.body.style.overflow='hidden';
  window.addEventListener('keydown',closeOnEscape);
  return()=>{
    document.body.style.overflow=previousOverflow;
    window.removeEventListener('keydown',closeOnEscape);
  };
},[selected,buyerInfo,busy]);
const fmt=(n:number)=>String(n).padStart(2,'0');
const closeRegistration=()=>{if(!busy){N(null);A('');C('')}};
async function handleNumberClick(num:number){
  if(busy||state?.winner!=null)return;
  if(state?.numbers.includes(num)){
    const {data,error}=await db.rpc('number_info',{rid:state.id,num});
    if(error){if(!/fetch/i.test(error.message))M(error.message);return;}
    if(data)setBuyerInfo({number:num,name:data.name,contact:data.contact});
    return;
  }
  N(num);
}
async function act(fn:string,args:object){B(true);M('');try{const {error}=await db.rpc(fn,args);if(error)throw error;await refresh();return true}catch(e:any){const message=e instanceof Error?e.message:String(e);if(!/fetch/i.test(message))M(message);return false}finally{B(false)}}
async function draw(){const timer=setInterval(()=>T(Math.floor(Math.random()*100)),75);await act('draw_raffle',{rid:state!.id});clearInterval(timer);T(null)}
return <main className="max-w-3xl mx-auto p-5 sm:p-10 space-y-6"><header><p className="text-emerald-400 tracking-widest text-sm">SORTEO DIGITAL</p><h1 className="text-4xl font-bold">Sorteo Sindicato SUPCAPRA</h1><p className="text-slate-400">Elegí un número del 00 al 99.</p></header><section className="bg-slate-800 rounded-2xl p-5"><div className="flex justify-between"><span>Números registrados</span><b>{state?.numbers.length??0}/{TOTAL_NUMBERS}</b></div><div className="h-2 bg-slate-700 rounded-full my-4"><div className="h-full bg-emerald-400 rounded-full" style={{width:`${state?.numbers.length??0}%`}}/></div><div className="grid grid-cols-5 sm:grid-cols-10 gap-2">{Array.from({length:visibleNumbers},(_,i)=><button key={i} aria-disabled={Boolean(state?.winner!=null||busy)} onClick={()=>handleNumberClick(i)} className={`number-fade-in aspect-square rounded-md text-base font-bold ${state?.winner===i?'!opacity-100 bg-amber-400 text-black':state?.numbers.includes(i)?'bg-emerald-500 text-white':selected===i?'bg-emerald-400 text-black':'bg-slate-900 text-emerald-300'}`}>{fmt(i)}</button>)}</div>{visibleNumbers<TOTAL_NUMBERS&&<div ref={loadMoreRef} className="flex min-h-14 items-end justify-center pt-3"><button type="button" onClick={()=>setVisibleNumbers(current=>Math.min(current+NUMBERS_PER_LOAD,TOTAL_NUMBERS))} className="rounded-lg border border-emerald-400/30 bg-slate-900 px-3 py-1.5 text-sm font-semibold text-emerald-300 hover:bg-slate-700">Ver más números</button></div>}</section>{selected!==null&&state?.winner==null&&<div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm" onMouseDown={e=>{if(e.target===e.currentTarget)closeRegistration()}}><form role="dialog" aria-modal="true" aria-labelledby="registration-title" className="w-full max-w-md space-y-4 rounded-2xl border border-slate-700 bg-slate-800 p-6 shadow-2xl" onSubmit={async e=>{e.preventDefault();if(!state){M('No se pudo conectar con el sorteo.');return}if(await act('register_number',{rid:state.id,num:selected,person:name,contact_info:contact})){setNotification(`Número ${fmt(selected)} registrado correctamente.`);N(null);A('');C('')}}}><div className="flex items-center justify-between gap-4"><div><p className="text-sm text-slate-400">Datos del comprador</p><h2 id="registration-title" className="text-xl font-bold">Registrar número {fmt(selected)}</h2></div><button type="button" aria-label="Cerrar formulario" disabled={busy} onClick={closeRegistration} className="rounded-lg px-3 py-2 text-xl text-slate-400 hover:bg-slate-700 hover:text-white">×</button></div><label className="block space-y-2"><span className="text-sm font-medium">Nombre</span><input autoFocus required autoComplete="name" maxLength={120} placeholder="Nombre de la persona" value={name} onChange={e=>A(e.target.value)}/></label><label className="block space-y-2"><span className="text-sm font-medium">Teléfono</span><input type="tel" inputMode="tel" required autoComplete="tel" maxLength={200} placeholder="Número de teléfono" value={contact} onChange={e=>C(e.target.value)}/></label>{msg&&<p role="status" className="text-sm text-rose-300">{msg}</p>}<div className="flex gap-3 pt-2"><button type="button" disabled={busy} onClick={closeRegistration} className="w-full rounded-lg bg-slate-700 p-3 font-bold">Cancelar</button><button disabled={busy} className="w-full rounded-lg bg-emerald-400 p-3 font-bold text-black">{busy?'Guardando…':'Guardar'}</button></div></form></div>}{buyerInfo&&<div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm" onMouseDown={e=>{if(e.target===e.currentTarget)setBuyerInfo(null)}}><div role="dialog" aria-modal="true" aria-labelledby="buyer-info-title" className="w-full max-w-md space-y-5 rounded-2xl border border-slate-700 bg-slate-800 p-6 shadow-2xl"><div className="flex items-center justify-between gap-4"><div><p className="text-sm text-emerald-400">Número vendido</p><h2 id="buyer-info-title" className="text-xl font-bold">Información del número {fmt(buyerInfo.number)}</h2></div><button type="button" aria-label="Cerrar información" onClick={()=>setBuyerInfo(null)} className="rounded-lg px-3 py-2 text-xl text-slate-400 hover:bg-slate-700 hover:text-white">×</button></div><dl className="space-y-4"><div className="rounded-xl bg-slate-900 p-4"><dt className="text-sm text-slate-400">Comprador</dt><dd className="mt-1 text-lg font-semibold">{buyerInfo.name}</dd></div><div className="rounded-xl bg-slate-900 p-4"><dt className="text-sm text-slate-400">Teléfono</dt><dd className="mt-1 text-lg font-semibold"><a className="text-emerald-300 hover:underline" href={`tel:${buyerInfo.contact}`}>{buyerInfo.contact}</a></dd></div></dl><button type="button" onClick={()=>setBuyerInfo(null)} className="w-full rounded-lg bg-slate-700 p-3 font-bold">Cerrar</button></div></div>}{(spin!==null||state?.winner!=null)&&<div className="text-center p-6 bg-slate-800 rounded-2xl"><p>Número ganador</p><strong className="text-6xl text-amber-400">{fmt(spin??state!.winner!)}</strong></div>}{isAdmin&&<button disabled={busy||state?.numbers.length!==TOTAL_NUMBERS||state.winner!==null} onClick={draw} className="w-full bg-emerald-400 text-black rounded-xl p-4 font-bold">Sortear (administrador)</button>}<p role="status">{msg}</p>{notification&&<div role="status" className="toast-in fixed right-4 top-4 z-[60] flex w-[calc(100%-2rem)] max-w-sm items-start gap-3 rounded-xl border border-emerald-400/30 bg-slate-800 p-4 shadow-2xl"><span aria-hidden="true" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-400 font-bold text-slate-950">✓</span><div className="min-w-0 flex-1"><p className="font-bold text-white">Compra guardada</p><p className="mt-0.5 text-sm text-slate-300">{notification}</p></div><button type="button" aria-label="Cerrar notificación" onClick={()=>setNotification(null)} className="text-xl leading-none text-slate-400 hover:text-white">×</button></div>}<details className="hidden"><summary>Acceso administrador</summary><form onSubmit={async e=>{e.preventDefault();const {error}=await db.auth.signInWithOtp({email,options:{shouldCreateUser:false}});M(error?.message??'Revisá tu correo.')}}><input type="email" required value={email} onChange={e=>E(e.target.value)} placeholder="Email administrador"/><button>Enviar enlace de acceso</button></form><button onClick={()=>act('new_raffle',{})}>Crear nuevo sorteo</button></details></main>}

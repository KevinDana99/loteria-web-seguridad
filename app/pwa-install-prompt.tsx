'use client';

import {useEffect,useState} from 'react';

interface InstallPromptEvent extends Event{
  prompt:()=>Promise<void>;
  userChoice:Promise<{outcome:'accepted'|'dismissed'}>;
}

export default function PwaInstallPrompt(){
  const [installEvent,setInstallEvent]=useState<InstallPromptEvent|null>(null);

  useEffect(()=>{
    const onPrompt=(event:Event)=>{
      event.preventDefault();
      setInstallEvent(event as InstallPromptEvent);
    };
    const clearPrompt=()=>setInstallEvent(null);
    window.addEventListener('beforeinstallprompt',onPrompt);
    window.addEventListener('appinstalled',clearPrompt);
    return()=>{
      window.removeEventListener('beforeinstallprompt',onPrompt);
      window.removeEventListener('appinstalled',clearPrompt);
    };
  },[]);

  if(!installEvent)return null;

  const install=async()=>{
    await installEvent.prompt();
    await installEvent.userChoice;
    setInstallEvent(null);
  };

  return <button type="button" onClick={install} className="fixed bottom-4 right-4 z-[70] rounded-xl bg-emerald-400 px-4 py-2.5 text-sm font-bold text-slate-950 shadow-2xl">Instalar app</button>;
}

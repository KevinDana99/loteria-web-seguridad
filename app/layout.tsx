import './style.css';
import type {Metadata,Viewport} from 'next';
import ServiceWorkerRegistration from './service-worker-registration';
import PwaInstallPrompt from './pwa-install-prompt';

export const metadata:Metadata={
  title:'Sorteo Sindicato SUPCAPRA',
  description:'Sorteo digital del Sindicato SUPCAPRA.',
  applicationName:'Sorteo SUPCAPRA',
  manifest:'/manifest.webmanifest',
  appleWebApp:{capable:true,statusBarStyle:'black-translucent',title:'Sorteo SUPCAPRA'},
  icons:{icon:[{url:'/icons/icon-192.png',sizes:'192x192',type:'image/png'},{url:'/icons/icon-512.png',sizes:'512x512',type:'image/png'}],apple:'/icons/apple-touch-icon.png'},
};

export const viewport:Viewport={themeColor:'#34d399',colorScheme:'dark'};

export default function Layout({children}:{children:React.ReactNode}){return <html lang="es"><body>{children}<ServiceWorkerRegistration/><PwaInstallPrompt/></body></html>}

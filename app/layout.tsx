import type { Metadata } from 'next';
import './style.css';
export const metadata: Metadata={title:'Nimali Udeshika — Inside the App',description:'Mobile and full-stack software engineer. Flutter, Android, iOS and backend systems.',openGraph:{title:'Inside the App — Nimali Udeshika',description:'Beautiful on the outside. Engineered from within.'}};
export default function Layout({children}:{children:React.ReactNode}){return <html lang="en"><body>{children}</body></html>}

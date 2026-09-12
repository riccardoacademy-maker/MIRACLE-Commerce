import "./globals.css";
import type {Metadata} from "next";
export const metadata:Metadata={title:"Miracle AI Work",description:"Il tuo lavoro, potenziato dall'intelligenza artificiale."};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="it"><body>{children}</body></html>}

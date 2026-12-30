import type { Metadata } from "next";
import "./globals.css";
import SessionGate from "@/components/session-gate";
export const metadata:Metadata={title:"Private Business Diary | Personal Workspace",description:"A private workspace for company relationships, correspondence and personal notes."};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="en"><body><SessionGate>{children}</SessionGate></body></html>}

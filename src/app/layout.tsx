import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import ParentRootLayout from "./parent-layout";
import { Metadata } from "next";
import { headers } from "next/headers";

const geistSans = Geist({
    variable: "--font-geist-sans",
    subsets: ["latin"],
});

const geistMono = Geist_Mono({
    variable: "--font-geist-mono",
    subsets: ["latin"],
});

export async function generateMetadata(): Promise<Metadata> {
    const pathname = (await headers()).get("pathname")! || "/";
    let title = "WBETrain | ";
    if (pathname === "/announcements-management") {
        title += "Announcements Management";
    } else if (pathname.startsWith("/assignment/")) {
        title += pathname.split("/").at(-3)![0].toUpperCase() + pathname.split("/").at(-3)!.slice(1) + " " + pathname.split("/").at(-1)![0].toUpperCase() + pathname.split("/").at(-1)!.slice(1) + " For " + pathname.split("/").at(-2);
    } else if (pathname === "/assignments") {
        title += "Assignments";
    } else if (pathname === "/create") {
        title += "Create Assignment";
    } else if (pathname === "/gradebook") {
        title += "Gradebook";
    } else if (pathname.startsWith("/upload")) {
        title += "Upload Work For " + pathname.split("/").at(-1)!;
    } else if (pathname === "/home") {
        title += "Home";
    } else {
        title = title.slice(0, -3);
    }
    // else if (pathname === "/decision") {
    //     title += "Decision Letter";
    // } 
    return {
        title,
        icons: "/favicon.ico"
    }
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
    return (
        <html lang="en">
            <body className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
                <ParentRootLayout>
                    {children}
                </ParentRootLayout>
                <style dangerouslySetInnerHTML={{ __html: `* {-ms-overflow-style: none; scrollbar-width: none} *::-webkit-scrollbar {display: none}` }}></style>
            </body>
        </html>
    );
}
import "./globals.css";
import Navbar from "@/components/Header";

export default function RootLayout({ children }: { children: React.ReactNode }) {
    return (
        <html lang="en">
        <body className="bg-[#f5f5f5] text-black">
        <Navbar></Navbar>
        {children}
        </body>
        </html>
    );
}

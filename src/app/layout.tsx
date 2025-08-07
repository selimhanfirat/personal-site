import "./globals.css";
import Navbar from "@/components/Header";

export default function RootLayout({ children }: { children: React.ReactNode }) {
    return (
        <html lang="en">
        <body className="bg-[#f5f5f5] text-black px-6 max-w-3xl mx-auto">
        <Navbar></Navbar>
        {children}
        </body>
        </html>
    );
}
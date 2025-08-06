import Image from "next/image";
import Link from "next/link";

function Navbar() {
    return (
            <nav className="flex gap-x-10 text-black sticky-top p-5 justify-center items-center">
                <Link href="/" className="">
                    about
                </Link>
                <Link href="/projects" className="">
                    projects
                </Link>
                <Link href="/" className="">
                    blog
                </Link>
                <Link href="/" className="">
                    contact
                </Link>
            </nav>
    );
}

export default Navbar;
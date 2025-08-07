import Link from "next/link";
import NavItem from "@/components/NavItem";

function Navbar() {
    return (
            <nav className="flex gap-x-10 text-black sticky-top p-5 justify-center items-center">
                <NavItem href = "about"></NavItem>
                <NavItem href = "projects"></NavItem>
                <NavItem href = "gallery"></NavItem>
                <NavItem href = "feedback"></NavItem>

            </nav>
    );
}

export default Navbar;
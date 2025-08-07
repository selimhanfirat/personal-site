import Link from "next/link";

interface NavItemProps {
    href: string;
}

function NavItem( { href }: NavItemProps ) {
    return (
        <Link href = {`/${href}`}>
            {href}
        </Link>
    )
}

export default NavItem;
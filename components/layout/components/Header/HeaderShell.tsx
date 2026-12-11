"use client";

import { useEffect, useState } from "react";
import HamburgerButton from "./HamburgerButton";
import styles from "../../styles.module.css";

type Props = {
    children: React.ReactNode;
    mobileMenu: React.ReactNode;
};

export default function HeaderShell({ children, mobileMenu }: Props) {
    const [isScrolled, setIsScrolled] = useState(false);
    const [open, setOpen] = useState(false);

    useEffect(() => {
        const handleScroll = () => {
            setIsScrolled(window.scrollY > 10);
        };

        handleScroll();
        window.addEventListener("scroll", handleScroll, { passive: true });

        return () => {
            window.removeEventListener("scroll", handleScroll);
        };
    }, []);

    return (
        <header
            className={`${styles.header}  ${isScrolled ? styles.scrolled : ""}`}
        >
            <div className="container">
                <HamburgerButton
                    open={open}
                    onClick={() => setOpen((value) => !value)}
                >
                    {mobileMenu}
                </HamburgerButton>

                {children}
            </div>
        </header>
    );
}

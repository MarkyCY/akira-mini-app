"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

interface LinkItem {
    href: string;
    label: string;
    icon: keyof typeof icons;
}

const links: LinkItem[] = [
    { href: "/", label: "Home", icon: "home" },
    { href: "/contest", label: "Concursos", icon: "game" },
    { href: "/settings", label: "Ajustes", icon: "settings" },
    { href: "/space", label: "Space", icon: "shop" },
];

const icons = {
    home: (active: boolean) => (
        <svg className={`w-5 h-5 transition-colors ${active ? "text-neutral-900 dark:text-white" : "text-gray-500 dark:text-gray-400 group-hover:text-neutral-900 dark:group-hover:text-neutral-200"}`} xmlns="http://www.w3.org/2000/svg" fill="currentColor" viewBox="0 0 20 20">
            <path d="m19.707 9.293-2-2-7-7a1 1 0 0 0-1.414 0l-7 7-2 2a1 1 0 0 0 1.414 1.414L2 10.414V18a2 2 0 0 0 2 2h3a1 1 0 0 0 1-1v-4a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v4a1 1 0 0 0 1 1h3a2 2 0 0 0 2-2v-7.586l.293.293a1 1 0 0 0 1.414-1.414Z" />
        </svg>
    ),
    game: (active: boolean) => (
        <svg xmlns="http://www.w3.org/2000/svg" fill="currentColor" className={`w-5 h-5 transition-colors ${active ? "text-neutral-900 dark:text-white" : "text-gray-500 dark:text-gray-400 group-hover:text-neutral-900 dark:group-hover:text-neutral-200"}`} viewBox="3 3 17 17"><path fillRule="evenodd" d="M20.337 3.664c.213.212.354.486.404.782.294 1.711.657 5.195-.906 6.76-1.77 1.768-8.485 5.517-10.611 6.683a.99.99 0 0 1-1.176-.173l-.882-.88-.877-.884a.99.99 0 0 1-.173-1.177c1.165-2.126 4.913-8.841 6.682-10.611 1.562-1.563 5.046-1.198 6.757-.904.296.05.57.191.782.404M5.407 7.576l4-.341-2.69 4.48-2.857-.334a.996.996 0 0 1-.565-1.694zm11.357 7.02-.34 4-2.111 2.113a.996.996 0 0 1-1.69-.565l-.422-2.807zm.84-6.21a1.99 1.99 0 1 1-3.98 0 1.99 1.99 0 0 1 3.98 0" clipRule="evenodd"/></svg>
    ),
    settings: (active: boolean) => (
        <svg className={`w-5 h-5 transition-colors ${active ? "text-neutral-900 dark:text-white" : "text-gray-500 dark:text-gray-400 group-hover:text-neutral-900 dark:group-hover:text-neutral-200"}`} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 20 20">
            <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 12.25V1m0 11.25a2.25 2.25 0 0 0 0 4.5m0-4.5a2.25 2.25 0 0 1 0 4.5M4 19v-2.25m6-13.5V1m0 2.25a2.25 2.25 0 0 0 0 4.5m0-4.5a2.25 2.25 0 0 1 0 4.5M10 19V7.75m6 4.5V1m0 11.25a2.25 2.25 0 1 0 0 4.5 2.25 2.25 0 0 0 0-4.5ZM16 19v-2" />
        </svg>
    ),
    shop: (active: boolean) => (
        <svg className={`w-5 h-5 transition-colors ${active ? "text-neutral-900 dark:text-white" : "text-gray-500 dark:text-gray-400 group-hover:text-neutral-900 dark:group-hover:text-neutral-200"}`} viewBox="0 0 21 21" fill="none" stroke="currentColor" strokeWidth="2" xmlns="http://www.w3.org/2000/svg">
            <path stroke="none" d="M0 0h24v24H0z" fill="none" />
            <path d="M4 7l.867 12.143a2 2 0 0 0 2 1.857h10.276a2 2 0 0 0 2 -1.857l.867 -12.143h-16z" />
            <path d="M8.5 7c0 -1.653 1.5 -4 3.5 -4s3.5 2.347 3.5 4" />
            <path d="M9.5 17c.413 .462 1 1 2.5 1s2.5 -.897 2.5 -2s-1 -1.5 -2.5 -2s-2 -1.47 -2 -2c0 -1.104 1 -2 2 -2s1.5 0 2.5 1" />
        </svg>
    )
};

export default function NavBarButtons() {
    const pathname = usePathname();

    return (
        <div className="fixed bottom-0 left-0 z-50 w-full h-16 bg-white/90 border-t border-gray-200 dark:bg-neutral-800/50 dark:border-neutral-600/40 backdrop-blur-xl">
            <div className="grid h-full max-w-lg grid-cols-4 mx-auto font-medium">
                {links.map((link) => {
                    const isActive =
                        link.href === "/"
                            ? pathname === "/"
                            : pathname.startsWith(link.href);

                    return (
                        <Link
                            key={link.href}
                            href={link.href}
                            aria-current={isActive ? "page" : undefined}
                            className="relative inline-flex flex-col items-center justify-center gap-1 px-3 transition-colors group"
                        >
                            {isActive && (
                                <span
                                    aria-hidden="true"
                                    className="absolute top-0 h-0.5 w-10 rounded-full bg-neutral-900 dark:bg-white"
                                />
                            )}
                            <span
                                className={`inline-flex items-center justify-center rounded-full px-3 py-1 transition-colors ${
                                    isActive
                                        ? ""
                                        : ""
                                }`}
                            >
                                {icons[link.icon](isActive)}
                            </span>
                            <span
                                className={`text-[11px] leading-none transition-colors ${
                                    isActive
                                        ? "font-semibold text-neutral-900 dark:text-white"
                                        : "text-gray-500 dark:text-gray-400 group-hover:text-neutral-900 dark:group-hover:text-neutral-200"
                                }`}
                            >
                                {link.label}
                            </span>
                        </Link>
                    );
                })}
            </div>
        </div>
    );
}
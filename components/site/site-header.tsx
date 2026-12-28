"use client";

import { useRef } from "react";
import { Logo } from "@/components/site/logo";
import { PixelIcon } from "@/components/ui/pixel-icon";
import { navigation, person } from "@/lib/content";

// React 18 todavía no tipa la API nativa de popover.
const menuTrigger = { popovertarget: "menu-principal" } as object;
const menuPopover = { popover: "auto" } as object;

export function SiteHeader() {
  const menuRef = useRef<HTMLUListElement>(null);
  const closeMenu = () => {
    if (menuRef.current?.matches(":popover-open")) menuRef.current.hidePopover();
  };

  return (
    <header className="sticky top-0 z-40 h-16 bg-vino-950">
      <div className="wrap flex h-full items-center justify-between gap-6">
        <a href="#contenido" className="brand flex items-center gap-3 whitespace-nowrap font-pixel text-2xl leading-none min-[360px]:text-3xl">
          <Logo className="h-11 w-auto text-rosa" />
          {person.brand}
        </a>
        <nav aria-label="Principal">
          <button
            type="button"
            {...menuTrigger}
            className="-mr-3 flex min-h-11 items-center gap-2.5 px-3 font-pixel text-2xl leading-none md:hidden"
          >
            <PixelIcon name="menu" />
            Menú
          </button>
          <ul
            ref={menuRef}
            id="menu-principal"
            {...menuPopover}
            className="inset-auto right-4 top-[4.5rem] m-0 w-56 bg-vino-950 p-3 text-rosa backdrop:bg-vino-950/60 md:static md:flex md:w-auto md:gap-3 md:p-0 lg:gap-7"
          >
            {navigation.map(({ href, label }) => (
              <li key={href}>
                <a
                  href={href}
                  onClick={closeMenu}
                  className="flex min-h-11 items-center px-3 font-pixel text-[1.6rem] leading-none transition-colors hover:text-oro md:px-0"
                >
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <span aria-hidden className="progress" />
    </header>
  );
}

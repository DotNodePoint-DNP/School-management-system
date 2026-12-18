"use client";

import Image from "next/image";
import { useState } from "react";

export function LoginIdentity({ name, localName, logo }: {
  name: string;
  localName?: string | null;
  logo?: string;
}) {
  const [failedLogo, setFailedLogo] = useState<string>();
  const initials = name.trim().split(/\s+/u).slice(0, 3).map(word => Array.from(word)[0]).join("");

  return (
    <div className="relative z-10 flex items-center gap-4 md:flex-col md:items-start md:gap-7">
      <div className="grid size-16 shrink-0 place-items-center overflow-hidden rounded-2xl bg-white p-2 text-xl font-bold tracking-tight text-[#174743] shadow-md md:size-24 md:text-3xl">
        {logo && logo !== failedLogo ? (
          <Image src={logo} alt="" width={80} height={80} unoptimized onError={() => setFailedLogo(logo)} className="size-full object-contain" />
        ) : <span aria-hidden>{initials}</span>}
      </div>
      <div className="min-w-0">
        <p className="max-w-[13ch] break-words font-serif text-2xl leading-tight md:text-5xl">{name}</p>
        {localName && <p lang="ne" className="mt-2 break-words text-sm leading-relaxed text-[#d9ede5] md:text-lg">{localName}</p>}
      </div>
    </div>
  );
}

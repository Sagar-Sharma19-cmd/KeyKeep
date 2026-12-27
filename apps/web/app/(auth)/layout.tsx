import Link from "next/link";
import { HeldK } from "@/components/brand/held-k";
import { Logo } from "@/components/brand/logo";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { siteConfig } from "@/config/site";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col lg:grid lg:grid-cols-[minmax(0,11fr)_minmax(0,10fr)]">
      <div className="dark stage flex h-40 shrink-0 flex-col justify-between p-5 sm:p-8 lg:h-auto lg:p-12">
        <HeldK
          hasDiamond
          className="-right-6 -top-[15%] h-[130%] lg:-left-[22%] lg:right-auto lg:top-[4%] lg:h-auto lg:w-[116%]"
        />
        <Link href="/" aria-label={`${siteConfig.name} home`} className="focus-ring w-fit rounded-sm">
          <Logo />
        </Link>
        <p className="font-display text-xl font-semibold tracking-[-0.03em] lg:text-headline">
          Every secret.
          <br />
          One secure home.
        </p>
      </div>

      <div className="flex flex-1 flex-col px-5 pb-10 pt-5 sm:px-8 lg:min-h-dvh">
        <div className="flex justify-end">
          <ThemeToggle />
        </div>
        <main className="mx-auto flex w-full max-w-sm flex-1 flex-col pt-6 lg:justify-center lg:py-10">
          {children}
        </main>
      </div>
    </div>
  );
}

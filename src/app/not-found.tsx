import Link from "next/link";
import { Sprout } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function NotFound() {
  return (
    <div className="mx-auto flex w-full max-w-xl flex-1 flex-col items-center justify-center px-4 py-20 text-center">
      <span className="grid size-16 place-items-center rounded-full bg-secondary text-primary">
        <Sprout className="size-8" aria-hidden />
      </span>
      <h1 className="mt-6 text-3xl font-bold tracking-tight text-foreground">Page not found</h1>
      <p className="mt-2 max-w-sm text-muted-foreground">
        This field is empty — the page or harvest batch you&apos;re looking for doesn&apos;t exist
        or may have been moved.
      </p>
      <Link href="/" className={cn(buttonVariants(), "mt-6 h-11 rounded-full px-6")}>
        Back to Home
      </Link>
    </div>
  );
}

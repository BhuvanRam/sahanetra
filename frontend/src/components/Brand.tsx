import { Link } from "react-router-dom";

export function Brand({ to = "/" }: { to?: string }) {
  return (
    <Link to={to} className="flex items-center gap-3">
      <img
        src="/sahanetra-logo.jpg"
        alt=""
        className="h-12 w-auto rounded-md"
      />
      <span className="flex flex-col">
        <span className="font-wordmark text-2xl font-extrabold leading-none tracking-tight">
          <span className="text-forest dark:text-emerald-300">Saha</span>
          <span className="text-gold">Netra</span>
        </span>
        <span className="mt-1 text-xs italic text-forest/80 dark:text-gold/90">
          One shared view for deeper learning.
        </span>
      </span>
    </Link>
  );
}

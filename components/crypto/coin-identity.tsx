import Link from "next/link";

export function CoinLogo({ src, size = 28 }: { src: string; size?: number }) {
  if (!src) return <span className="shrink-0 rounded-full bg-border" style={{ width: size, height: size }} />;
  // Remote logos from whichever data provider is configured; next/image would need a host allowlist.
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt="" width={size} height={size} loading="lazy" className="shrink-0 rounded-full" />;
}

export function CoinLink({ coin }: { coin: { id: string; name: string; symbol: string; image: string } }) {
  return (
    <Link href={`/coins/${coin.id}`} className="group flex items-center gap-3">
      <CoinLogo src={coin.image} />
      <span className="min-w-0">
        <span className="block max-w-40 truncate font-medium group-hover:text-accent">{coin.name}</span>
        <span className="block text-xs uppercase text-muted">{coin.symbol}</span>
      </span>
    </Link>
  );
}

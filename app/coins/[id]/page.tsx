import type { Metadata } from "next";
import { CoinDetailView } from "@/components/crypto/coin-detail-view";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  return { title: id.split("-").map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(" ") };
}

export default async function CoinPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <CoinDetailView key={id} id={id} />;
}

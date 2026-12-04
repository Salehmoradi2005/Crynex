import { MarketOverview } from "@/components/dashboard/market-overview";
import { MarketTable } from "@/components/dashboard/market-table";

export default function DashboardPage() {
  return (
    <div className="space-y-8">
      <MarketOverview />
      <MarketTable />
    </div>
  );
}

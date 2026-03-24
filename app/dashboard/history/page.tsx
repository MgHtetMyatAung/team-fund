import { getTransactionHistory } from "@/actions/history";
import { HistoryClient } from "./history-client";

export default async function HistoryPage() {
  const history = await getTransactionHistory();

  return (
    <div className="p-8">
      <HistoryClient history={history} />
    </div>
  );
}

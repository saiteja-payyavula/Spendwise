import { SpendWiseProvider } from "./context/SpendWiseContext";
import { useSpendWise } from "./context/useSpendWise";
import { AppShell } from "./components/layout/AppShell";
import { ToastContainer } from "./components/ui/ToastContainer";
import { DashboardSkeleton } from "./components/ui/Skeleton";
import { DashboardPage } from "./pages/DashboardPage";
import { TransactionsPage } from "./pages/TransactionsPage";
import { AddTransactionPage } from "./pages/AddTransactionPage";
import { AnalyticsPage } from "./pages/AnalyticsPage";
import { BudgetPage } from "./pages/BudgetPage";
import { CategoriesPage } from "./pages/CategoriesPage";
import { SettingsPage } from "./pages/SettingsPage";
import { AuthPage } from "./pages/AuthPage";

function SpendWiseRouter() {
  const {
    activeRoute,
    editingTransaction,
    profile,
    isAuthenticated,
    isPageTransitioning,
  } = useSpendWise();

  if (!isAuthenticated) {
    return (
      <>
        <AuthPage />
        <ToastContainer />
      </>
    );
  }

  return (
    <>
      <AppShell>
        {isPageTransitioning ? (
          <DashboardSkeleton />
        ) : (
          <>
            {activeRoute === "dashboard" && <DashboardPage />}
            {activeRoute === "transactions" && <TransactionsPage />}
            {activeRoute === "add-transaction" && (
              <AddTransactionPage key={editingTransaction?.id ?? "new"} />
            )}
            {activeRoute === "analytics" && <AnalyticsPage />}
            {activeRoute === "budget" && <BudgetPage />}
            {activeRoute === "categories" && <CategoriesPage />}
            {activeRoute === "settings" && <SettingsPage key={profile.email} />}
          </>
        )}
      </AppShell>
      <ToastContainer />
    </>
  );
}

export function App() {
  return (
    <SpendWiseProvider>
      <SpendWiseRouter />
    </SpendWiseProvider>
  );
}

export default App;

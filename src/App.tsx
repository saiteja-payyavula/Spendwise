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
    isAuthLoading,
    isPageTransitioning,
  } = useSpendWise();

  if (isAuthLoading) {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-gradient-to-br from-[#0F172A] via-[#1E1B4B] to-[#312E81]">
        <div className="flex flex-col items-center gap-4">
          <div className="h-12 w-12 animate-spin rounded-full border-4 border-white/20 border-t-white" />
          <p className="text-sm font-medium text-white/80">
            Verifying your session...
          </p>
        </div>
      </div>
    );
  }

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

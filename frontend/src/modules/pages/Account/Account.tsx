import { useState } from "react";
import { useCurrentUser } from "@/api/auth";
import { useMockPayOrder, useOrders, usePurchasedPatterns } from "@/api/orders";
import { Notice, PageHeaderBar } from "@/modules/components";
import { useAuthModalStore } from "@/store/authModalStore";
import { PurchasedCard } from "./сomponents/PurchasedCard/PurchasedCard";
import { OrdersSection } from "./сomponents/OrdersSection/OrdersSection";

import "./account.css";

type TabKey = "purchased" | "orders";

export const Account = () => {
  const { data: user, isLoading: isUserLoading } = useCurrentUser();
  const openLogin = useAuthModalStore((s) => s.openLogin);
  const isAuthenticated = Boolean(user);

  const [activeTab, setActiveTab] = useState<TabKey>("purchased");

  const {
    data: purchasedData,
    isLoading: isPurchasedLoading,
    error: purchasedError,
  } = usePurchasedPatterns(isAuthenticated);

  const {
    data: ordersData,
    isLoading: isOrdersLoading,
    error: ordersError,
  } = useOrders(isAuthenticated);

  const mockPayMutation = useMockPayOrder();

  const purchasedItems = purchasedData?.items ?? [];
  const orders = ordersData?.orders ?? [];
  const isDataLoading = isPurchasedLoading || isOrdersLoading;
  const activeError =
    purchasedError?.message ||
    ordersError?.message ||
    mockPayMutation.error?.message ||
    null;

  if (isUserLoading) {
    return (
      <div className="page-container account-page">
        <PageHeaderBar title="Личный кабинет" />
        <p>Загрузка...</p>
      </div>
    );
  }

  return (
    <div className="page-container account-page">
      <PageHeaderBar title="Личный кабинет" />

      {!user ? (
        <Notice
          message="Войдите или зарегистрируйтесь, чтобы получить доступ к своим выкройкам."
          action={{
            label: "Войти",
            onClick: () => openLogin(),
          }}
        />
      ) : (
        <div className="account-content">
          <div className="account-tabs" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "purchased"}
              className={activeTab === "purchased" ? "tab active" : "tab"}
              onClick={() => setActiveTab("purchased")}
            >
              Ваши выкройки ({purchasedItems.length})
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "orders"}
              className={activeTab === "orders" ? "tab active" : "tab"}
              onClick={() => setActiveTab("orders")}
            >
              История заказов ({orders.length})
            </button>
          </div>

          {activeError && <p className="account-error">{activeError}</p>}

          {isDataLoading ? (
            <p>Загружаем выкройки и заказы...</p>
          ) : activeTab === "purchased" ? (
            <section className="purchased-section">
              {purchasedItems.length === 0 ? (
                <p>У вас пока нет купленных выкроек.</p>
              ) : (
                <div className="purchased-grid">
                  {purchasedItems.map((item) => (
                    <PurchasedCard
                      key={`${item.orderId}-${item.patternId}`}
                      item={item}
                      onDownload={(p) =>
                        window.open(
                          p.downloadUrl,
                          "_blank",
                          "noopener,noreferrer",
                        )
                      }
                      onReview={() => {console.log('review')}}
                    />
                  ))}
                </div>
              )}
            </section>
          ) : (
            <section className="orders-section">
              {orders.length === 0 ? (
                <p>Заказов пока нет.</p>
              ) : (
                <OrdersSection
                  orders={orders}
                  isLoading={isOrdersLoading}
                  payingOrderId={
                    mockPayMutation.isPending
                      ? mockPayMutation.variables
                      : undefined
                  }
                  onPayOrder={(orderId) => mockPayMutation.mutate(orderId)}
                />
              )}
            </section>
          )}
        </div>
      )}
    </div>
  );
};

Account.displayName = "Account";

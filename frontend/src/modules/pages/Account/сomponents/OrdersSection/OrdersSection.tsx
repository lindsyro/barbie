import type { OrderRecord } from "@/api/orders";
import "./ordersSection.css";

const STATUS_LABELS: Record<string, string> = {
  paid: "Оплачен",
  pending: "Ожидает оплаты",
};

export interface OrdersSectionProps {
  orders: OrderRecord[];
  isLoading?: boolean;
  payingOrderId?: string;
  onPayOrder: (orderId: string) => void;
}

function formatOrderDate(dateString: string): string {
  try {
    return new Date(dateString).toLocaleDateString("ru-RU", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  } catch {
    return dateString;
  }
}

export const OrdersSection = ({
  orders,
  isLoading = false,
  payingOrderId,
  onPayOrder,
}: OrdersSectionProps) => {
  return (
    <section className="orders-section">
      {isLoading ? (
        <div className="orders-empty">
          <p>Загружаем заказы...</p>
        </div>
      ) : orders.length === 0 ? (
        <div className="orders-empty">
          <p>Заказов пока нет.</p>
        </div>
      ) : (
        <div className="orders-list">
          {orders.map((order) => {
            const isPayingThis = payingOrderId === order.id;

            return (
              <article key={order.id} className="order-card">
                <div className="order-top">
                  <div className="order-title-group">
                    <strong className="order-id">Заказ #{order.id}</strong>
                    <span className="order-date">
                      {formatOrderDate(order.createdAt)}
                    </span>
                  </div>

                  <span className={`order-status status-${order.status}`}>
                    {STATUS_LABELS[order.status] ?? order.status}
                  </span>
                </div>

                <ul className="order-items">
                  {order.items.map((it) => (
                    <li key={it.id} className="order-item">
                      <div className="order-item__main">
                        <span className="order-item__title">{it.title}</span>
                        {it.doll ? (
                          <span className="order-item__doll">{it.doll}</span>
                        ) : null}
                      </div>
                      <span className="order-item__price">
                        {it.price} {order.currency}
                      </span>
                    </li>
                  ))}
                </ul>

                <div className="order-footer">
                  <div className="order-total">
                    <span>Итого</span>
                    <strong>
                      {order.totalAmount} {order.currency}
                    </strong>
                  </div>

                  {order.status === "pending" && (
                    <button
                      type="button"
                      className="order-pay-btn"
                      disabled={isPayingThis}
                      onClick={() => onPayOrder(order.id)}
                    >
                      {isPayingThis ? "Оплачиваем..." : "Тестовая оплата"}
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
};

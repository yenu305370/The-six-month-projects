import { useState, useEffect, useRef } from "react";
import { useCart } from "../context/CartProvider";

export function CheckoutModal({ isOpen, onClose }) {
  const { items, total, dispatch } = useCart();
  const [orderSuccess, setOrderSuccess] = useState(false);
  const dialogRef = useRef(null);

  // Cleaned condition structure: clears SonarQube S6660
  useEffect(() => {
    const dialogElement = dialogRef.current;
    if (!dialogElement) return;

    if (isOpen && !dialogElement.open) {
      dialogElement.showModal();
    } else if (!isOpen && dialogElement.open) {
      dialogElement.close();
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const groupedItems = items.reduce((acc, item) => {
    if (!acc[item.id]) {
      acc[item.id] = { ...item, quantity: 0 };
    }
    acc[item.id].quantity += 1;
    return acc;
  }, {});

  const handleCheckout = () => {
    setOrderSuccess(true);
    setTimeout(() => {
      dispatch({ type: "clear" });
      setOrderSuccess(false);
      onClose();
    }, 1800);
  };

  const renderContent = () => {
    if (orderSuccess) {
      return (
        <div className="order-success-state">
          <div className="success-icon">✓</div>
          <h3>Melkam Megeb! (Enjoy your meal)</h3>
          <p>Your order has been sent to the kitchen.</p>
        </div>
      );
    }

    if (items.length === 0) {
      return (
        <div className="empty-state">
          <p className="empty-title">Your tray is empty</p>
          <p className="empty-sub">Add dishes from our menu to begin.</p>
        </div>
      );
    }

    return (
      <>
        <div className="cart-items-list">
          {Object.values(groupedItems).map((dish) => (
            <div key={dish.id} className="cart-item-row">
              <div className="cart-item-info">
                <span className="cart-item-name">{dish.name}</span>
                <span className="cart-item-rate">
                  {dish.price} ETB × {dish.quantity}
                </span>
              </div>
              <div className="cart-item-actions">
                <span className="cart-item-subtotal">
                  {(dish.price * dish.quantity).toLocaleString()} ETB
                </span>
                <button
                  type="button"
                  className="remove-btn"
                  onClick={() => dispatch({ type: "remove", id: dish.id })}
                  title="Remove item"
                  aria-label={`Remove ${dish.name}`}
                >
                  ✕
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="cart-footer">
          <div className="subtotal-row">
            <span>Subtotal</span>
            <span>{total.toLocaleString()} ETB</span>
          </div>
          <div className="subtotal-row total-highlight">
            <span>Grand Total</span>
            <span>{total.toLocaleString()} ETB</span>
          </div>

          <div className="modal-actions">
            <button
              type="button"
              className="clear-btn"
              onClick={() => dispatch({ type: "clear" })}
            >
              Clear Tray
            </button>
            <button
              type="button"
              className="checkout-btn"
              onClick={handleCheckout}
            >
              Order Now • {total.toLocaleString()} ETB
            </button>
          </div>
        </div>
      </>
    );
  };

  return (
    <dialog
      ref={dialogRef}
      className="modal-native"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
    >
      <div className="modal-card">
        <div className="modal-header">
          <h2>Your Order Tray</h2>
          <button
            type="button"
            className="close-btn"
            onClick={onClose}
            aria-label="Close modal"
          >
            ✕
          </button>
        </div>
        {renderContent()}
      </div>
    </dialog>
  );
}

export default CheckoutModal;
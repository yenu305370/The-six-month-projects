"use server";

import {
  addOrder,
  getDishById,
} from "../lib/data";

import {
  validateOrder,
} from "../lib/validation";


/* =========================================================
   PLACE ORDER
========================================================= */

export async function placeOrder(
  prevState,
  formData
) {
  try {
    /* -------------------------------------------------------
       Read form data
    ------------------------------------------------------- */

    const customerName =
      String(
        formData.get("customerName") || ""
      ).trim();

    const phone =
      String(
        formData.get("phone") || ""
      ).trim();

    const address =
      String(
        formData.get("address") || ""
      ).trim();

    const itemsValue =
      String(
        formData.get("items") || "[]"
      );


    /* -------------------------------------------------------
       Parse order items
    ------------------------------------------------------- */

    let requestedItems;

    try {
      requestedItems =
        JSON.parse(itemsValue);
    } catch {
      return {
        success: false,
        message:
          "Your order items are invalid.",
      };
    }


    /* -------------------------------------------------------
       Validate item collection
    ------------------------------------------------------- */

    if (
      !Array.isArray(
        requestedItems
      ) ||
      requestedItems.length === 0
    ) {
      return {
        success: false,
        message:
          "Please add at least one item to your order.",
      };
    }


    /* -------------------------------------------------------
       Build trusted order items
    ------------------------------------------------------- */

    const orderItems = [];

    for (const item of requestedItems) {
      const dish =
        getDishById(item.dishId);

      if (!dish) {
        return {
          success: false,
          message:
            "One of the selected dishes no longer exists.",
        };
      }

      const quantity =
        Number(item.quantity);

      if (
        !Number.isInteger(quantity) ||
        quantity < 1 ||
        quantity > 50
      ) {
        return {
          success: false,
          message:
            `Invalid quantity for ${dish.name}.`,
        };
      }

      orderItems.push({
        dishId: dish.id,
        name: dish.name,
        price: dish.price,
        quantity,
      });
    }


    /* -------------------------------------------------------
       Calculate total on the server
    ------------------------------------------------------- */

    const total =
      orderItems.reduce(
        (sum, item) =>
          sum +
          item.price *
            item.quantity,
        0
      );


    /* -------------------------------------------------------
       Create order
    ------------------------------------------------------- */

    const order = {
      id: crypto.randomUUID(),

      customerName,

      phone,

      address,

      items: orderItems,

      total,

      status: "pending",

      createdAt:
        new Date().toISOString(),
    };


    /* -------------------------------------------------------
       Validate order
    ------------------------------------------------------- */

    const validation =
      validateOrder(order);

    if (!validation.success) {
      console.error(
        "Order validation failed:",
        validation.error.issues
      );

      return {
        success: false,
        message:
          validation.error.issues[0]?.message ||
          "Please check your order information.",
      };
    }


    /* -------------------------------------------------------
       Save order
    ------------------------------------------------------- */

    const savedOrder =
      addOrder(validation.data);


    /* -------------------------------------------------------
       Return success
    ------------------------------------------------------- */

    return {
      success: true,

      message:
        "Your order has been placed successfully.",

      orderId:
        savedOrder.id,
    };

  } catch (error) {
    console.error(
      "placeOrder failed:",
      error
    );

    return {
      success: false,

      message:
        "Something went wrong while placing your order. Please try again.",
    };
  }
}
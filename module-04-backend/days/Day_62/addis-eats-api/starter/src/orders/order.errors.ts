export class OrderNotFoundError extends Error {
  constructor(public readonly id: number) {
    super(`Order ${id} was not found.`);
    this.name = "OrderNotFoundError";
  }
}

export class PaymentDeclinedError extends Error {
  constructor(
    public readonly phone: string,
    public readonly reason: string,
  ) {
    super(`Payment for ${phone} was declined: ${reason}`);
    this.name = "PaymentDeclinedError";
  }
}

export class InvalidOrderTransitionError extends Error {
  constructor(
    public readonly currentStatus: string,
    public readonly requestedStatus: string,
  ) {
    super(
      `An order in "${currentStatus}" cannot transition to "${requestedStatus}".`,
    );
    this.name = 'InvalidOrderTransitionError';
  }
}

export class DishRestaurantMismatchError extends Error {
  constructor(
    public readonly dishId: number,
    public readonly restaurantId: number,
  ) {
    super(
      `Dish ${dishId} is not served by restaurant ${restaurantId}. Choose a dish from that restaurant.`,
    );
    this.name = 'DishRestaurantMismatchError';
  }
}

export class OrderTotalTooLargeError extends Error {
  constructor() {
    super('This order total is too large to calculate safely.');
    this.name = 'OrderTotalTooLargeError';
  }
}

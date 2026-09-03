export const initialCartState = {
  items: [],
};

export function cartReducer(state, action) {
  switch (action.type) {
    case "add": {
      const existingIndex = state.items.findIndex(
        (item) => item.id === action.dish.id
      );
      if (existingIndex > -1) {
        const updatedItems = [...state.items];
        updatedItems[existingIndex] = {
          ...updatedItems[existingIndex],
          quantity: (updatedItems[existingIndex].quantity || 1) + 1,
        };
        return { ...state, items: updatedItems };
      }
      return {
        ...state,
        items: [...state.items, { ...action.dish, quantity: 1 }],
      };
    }

    case "remove":
      return {
        ...state,
        items: state.items.filter((dish) => dish.id !== action.id),
      };

    case "clear":
      return {
        ...state,
        items: [],
      };

    default:
      throw new Error(`Unknown action: ${action.type}`);
  }
}
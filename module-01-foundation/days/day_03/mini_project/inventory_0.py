import sys
from pathlib import Path

STOCK_FILE = Path("stock.txt")
LOW_STOCK_THRESHOLD = 10


def load_inventory(filepath: Path) -> dict[str, int]:
    # Quietly initialize an empty registry if file doesn't exist
    if not filepath.exists():
        return {}

    inventory = {}
    with filepath.open(encoding="utf-8") as f:
        for idx, line in enumerate(f, 1):
            line = line.strip()
            if not line or line.startswith("#"):
                continue
            
            try:
                item, qty_str = line.split(",", 1)
                inventory[item.strip()] = int(qty_str.strip())
            except (ValueError, IndexError):
                # Safely log bad format entries in the text file
                print(f"[System Warning] Skipping malformed inventory line {idx}: '{line}'")
                
    return inventory


def save_inventory(filepath: Path, inventory: dict[str, int]) -> None:
    with filepath.open("w", encoding="utf-8") as f:
        for item, qty in sorted(inventory.items()):
            f.write(f"{item},{qty}\n")


def display_status(inventory: dict[str, int]) -> None:
    if not inventory:
        print("\nInventory is currently empty.")
        return

    print("\n=== Current Stock Level ===")
    low_stock_alerts = []

    for item, qty in sorted(inventory.items()):
        status_flag = ""
        if qty < LOW_STOCK_THRESHOLD:
            status_flag = " (LOW STOCK)"
            low_stock_alerts.append(item)
        print(f"  * {item}: {qty} units{status_flag}")

    if low_stock_alerts:
        print(f"\n  Attention! Reorder needed for: {', '.join(low_stock_alerts)}")
    print("=" * 27)


def handle_adjustment(inventory: dict[str, int]) -> None:
    item = input("Enter item/medicine name: ").strip().title()
    if not item:
        return

    action = input("Choose action ([a]dd / [d]educt): ").strip().lower()
    if action not in ("a", "d"):
        print("Invalid action selection.")
        return

    try:
        raw_qty = int(input("Enter quantity: "))
        if raw_qty <= 0:
            print("Quantity must be a positive integer.")
            return
    except ValueError:
        print("Invalid input. Quantity must be a whole number.")
        return

    current_qty = inventory.get(item, 0)

    if action == "d":
        if raw_qty > current_qty:
            print(f"Error: Cannot deduct {raw_qty}. Only {current_qty} units of {item} in stock.")
            return
        inventory[item] = current_qty - raw_qty
    else:
        inventory[item] = current_qty + raw_qty

    print(f"Updated: {item} is now at {inventory[item]} units.")


def main():
    inventory = load_inventory(STOCK_FILE)

    while True:
        print("\n--- Pharmacy Manager ---")
        print(" [1] View Current Stock")
        print(" [2] Adjust Stock (Add/Deduct)")
        print(" [3] Save and Exit")
        print(" [4] Cancel and Exit")

        choice = input("Select an option (1-4): ").strip()

        if choice == "1":
            display_status(inventory)
        elif choice == "2":
            handle_adjustment(inventory)
        elif choice == "3":
            save_inventory(STOCK_FILE, inventory)
            print("Inventory changes saved successfully.")
            break
        elif choice == "4":
            print("Exiting. Any unsaved changes were discarded.")
            break
        else:
            print("Invalid option. Please enter a number between 1 and 4.")


if __name__ == "__main__":
    main()
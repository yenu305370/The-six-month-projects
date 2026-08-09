import sys
from pathlib import Path


def process_cities():
    """Extract and print distinct delivery locations."""
    cities = ["Addis Ababa", "Gondar", "Addis Ababa", "Hawassa", "Gondar", "Bahir Dar"]
    unique_cities = sorted(set(cities))  # Humans usually prefer sorted output for sets
    
    print("Unique Delivery Cities:")
    print(", ".join(unique_cities))
    print(f"Total Service Areas: {len(unique_cities)}\n")


def print_price_sheet():
    """Calculate values and print current menu pricing."""
    menu = {
        "Teff": 120,
        "Onion": 45,
        "Tomato": 60,
        "Berbere": 250,
        "Cooking Oil": 500,
    }
    
    # Apply standard 15% VAT and round clean to 2 decimal places
    vat_rate = 1.15
    print("Product Prices (with 15% VAT):")
    for item, base_price in menu.items():
        price_with_tax = round(base_price * vat_rate, 2)
        print(f"  - {item}: {price_with_tax:.2f} ETB")
    print()


def get_cheap_thresholds():
    """Extract items under our standard budget limit of 200 ETB."""
    prices = [100, 250, 400, 80]
    budget_limit = 200
    
    under_budget = [p for p in prices if p < budget_limit]
    print(f"Items below budget limit ({budget_limit} ETB): {under_budget}\n")


def manage_customer_list(filepath: Path):
    """Save customer queue and verify by reading back."""
    customers = ["Selam", "Kebede", "Marta"]
    
    # Save the list
    filepath.write_text("\n".join(customers) + "\n", encoding="utf-8")
    
    # Read and print the file safely
    if filepath.exists():
        print("Registered Customers:")
        for line in filepath.read_text(encoding="utf-8").splitlines():
            print(f"  * {line}")
    print()


def run_interactive_division():
    """Prompts user for division math until a valid number is provided."""
    print("--- Division Calculator ---")
    while True:
        try:
            user_input = input("Enter a number to divide 1000 by (or 'q' to quit): ").strip().lower()
            if user_input == 'q':
                break
                
            number = float(user_input)
            result = 1000 / number
            print(f"Result: 1000 / {number} = {result:.4f}\n")
            break  # Exit on successful division
            
        except ValueError:
            print("Error: That is not a valid number. Try again.")
        except ZeroDivisionError:
            print("Error: Cannot divide by zero. Try again.")


def main():
    # Run helper pipelines
    process_cities()
    print_price_sheet()
    get_cheap_thresholds()
    
    # Using Path for standard file handling
    data_file = Path("names.txt")
    manage_customer_list(data_file)
    
    run_interactive_division()


if __name__ == "__main__":
    main()
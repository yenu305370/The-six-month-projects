from pathlib import Path
from collections import defaultdict

TRANSACTIONS_FILE = Path("transactions.txt")
REPORT_FILE = Path("report.txt")


def parse_transactions(filepath: Path) -> dict[str, float]:
    """Reads transactions and aggregates total spend per customer."""
    totals = defaultdict(float)
    
    if not filepath.exists():
        print(f"Error: {filepath.name} not found. Nothing to process.")
        return {}

    with filepath.open(encoding="utf-8") as f:
        for line_num, line in enumerate(f, 1):
            line = line.strip()
            if not line or line.startswith("#"):
                continue
                
            try:
                name, amount_str = line.split(",", 1)
                totals[name.strip()] += float(amount_str.strip())
            except ValueError:
                # Handle malformed lines 
                print(f"Warning: Skipping malformed line {line_num}: '{line}'")
                
    return dict(totals)


def write_report(filepath: Path, sorted_data: list[tuple[str, float]]) -> None:
    """Writes the aggregated spend summary to a text file."""
    with filepath.open("w", encoding="utf-8") as f:
        f.write("Customer Spend Summary\n")
        f.write("   \n")
        for customer, total in sorted_data:
            f.write(f"{customer}: {total:2f} ETB\n")


def main():
    totals = parse_transactions(TRANSACTIONS_FILE)
    if not totals:
        return

    # Sort customers by spend descending
    ranked_spend = sorted(totals.items(), key=lambda item: item[1], reverse=True)

    # Print to console
    print("\nCustomer Spend Summary:")
    for customer, total in ranked_spend:
        print(f"  {customer}: {total:.2f} ETB")

    # Save to report
    write_report(REPORT_FILE, ranked_spend)
    print(f"\nReport successfully saved to {REPORT_FILE}")


if __name__ == "__main__":
    main()
# Definitive threshold constants for tiering
PREMIUM_THRESHOLD = 1000.0
STANDARD_THRESHOLD = 500.0


def get_balance_tier(balance: float) -> str:
    if balance >= PREMIUM_THRESHOLD:
        return "Premium"
    if balance >= STANDARD_THRESHOLD:
        return "Standard"
    return "Basic"


def generate_report(customer_records):
    # Establish dynamic padding based on actual input data lengths
    max_name_len = max(len(rec[0]) for rec in customer_records) if customer_records else 15
    name_width = max(max_name_len, 12) + 2
    
    # Track metrics
    tier_counts = {"Premium": 0, "Standard": 0, "Basic": 0}

    print("Customer Report")
    print("=" * (name_width + 36))
    
    # display clean header columns
    print(f"{'Customer Name':<{name_width}} {'Tire':<12} {'Balance':>12}")
    print("-" * (name_width + 36))

    for name, balance in customer_records:
        tier_name = get_balance_tier(balance)
        tier_counts[tier_name] += 1
        
        # Clean alignment: names left-aligned, tier left-aligned, balance right-aligned
        print(f"{name:<{name_width}} {tier_name:<12} {balance:>9.2f} ETB")

    print("-" * (name_width + 3))
    print("Tier Summary:")
    for tier_name, count in tier_counts.items():
        print(f"  * {tier_name:<10} : {count} customer(s)")


if __name__ == "__main__":
    # Sample dataset representing TeleBirr customer records
    raw_customers = [
        ("Abebe Kebede", 1250.00),
        ("Mekdes Alemu", 780.50),
        ("Yonas Tesfaye", 320.00),
        ("Selamawit Girma", 999.99),
        ("Dawit Bekele", 450.25),
        ("Hana Solomon", 1500.00),
    ]
    
    generate_report(raw_customers)
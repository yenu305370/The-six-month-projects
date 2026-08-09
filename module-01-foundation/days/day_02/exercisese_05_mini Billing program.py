# Exercise 5 — Comprehensive: Mini Billing Program

# ---------- 14. List of customer tuples (name, balance) ----------
customers = [
    ("Almaz", 1500),
    ("Dawit", 750),
    ("Tigist", 300),
    ("Bereket", 1200),
]


# ---------- 15. get_tier ----------
def get_tier(balance):
    if balance >= 1000:
        return "Premium"
    elif balance >= 500:
        return "Standard"
    else:
        return "Basic"


# ---------- 16. apply_tax ----------
def apply_tax(balance, rate=0.15):
    return balance + balance * rate


# ---------- 17. Loop through customers ----------
total_customers = 0   # 18. counter
running_total = 0     # 18. running total of balances

for name, balance in customers:
    tier = get_tier(balance)
    balance_with_tax = apply_tax(balance)

    if tier == "Premium":
        print(f" Congratulations {name}, you are a Premium customer!")

    print(f"{name}: {tier} | Balance: {balance} ETB | With tax: {balance_with_tax} ETB")

    # update the running totals inside the loop
    total_customers += 1
    running_total += balance

print()

# ---------- 18. Final summary, printed once the loop finishes ----------
print(f"Processed {total_customers} customers.")
print(f"Combined balance of all customers: {running_total} ETB")
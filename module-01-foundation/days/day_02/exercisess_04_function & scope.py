# Exercise 4 — Functions & Scope

# ---------- 9. is_even ----------
def is_even(number):
    return number % 2 == 0


print("is_even(4):", is_even(4))
print("is_even(7):", is_even(7))
print()

# ---------- 10. add_tax with default parameter ----------
def add_tax(price, rate=0.15):
    return price + price * rate


# ---------- 11. Call with default, then with keyword argument ----------
default_result = add_tax(1000)
custom_result = add_tax(1000, rate=0.10)

print("add_tax(1000):", default_result)
print("add_tax(1000, rate=0.10):", custom_result)
print()

# ---------- 12. describe_balance ----------
def describe_balance(balance):
    # 'tier' is a LOCAL variable — it only exists inside this function
    if balance >= 1000:
        tier = "Premium"
    elif balance >= 500:
        tier = "Standard"
    else:
        tier = "Basic"
    return tier


result = describe_balance(750)
print("describe_balance(750):", result)
print()

# ---------- 13. Local vs global scope ----------
# Trying to print(tier) here fails with:
# NameError: name 'tier' is not defined
# This is because 'tier' was created INSIDE describe_balance(), so it is a
# local variable that only exists in that function's local scope. Once the
# function finishes running, 'tier' is destroyed and is not accessible
# from the global (outer) scope where this print statement lives.

try:
    print(tier) # type: ignore
except NameError as e:
    print("Error caught:", e)
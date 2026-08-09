# Exercise 3 — Loops

# ---------- Part A (while) ----------
print("Part A: Balance Countdown")

balance = 500  # starting value

while balance > 0:  # condition
    print("Current balance:", balance, "ETB")
    balance -= 100  # something that changes, so the loop can end

print()

# ---------- Part B (for + range) ----------
print("Part B: 5 Times Table")

for i in range(1, 11):
    print(f"5 x {i} = {5 * i}")

print()

# ---------- Part C (for + list + continue) ----------
print("Part C: Greetings (skip Tigist)")

names = ["Almaz", "Dawit", "Tigist", "Bereket"]

for name in names:
    if name == "Tigist":
        continue  # skip this one
    print("Hello,", name + "!")

print()

# ---------- Part D (break) ----------
print("Part D: First number divisible by 7")

for number in range(1, 21):
    if number % 7 == 0:
        print("Found it:", number)
        break
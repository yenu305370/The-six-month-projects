#1. Tamprature label
#--------------------------------
print("===1.Temprature Label===")
#--------------------------------
temp_c=float(input("Enter a temprature in °C:"))
if temp_c <15:
    label="cold"
elif temp_c<=28:
    label="warm"
else:label="hot"
print(f"{temp_c}°C)is {label}\n")
#----------------------------------------------

"""Recipt Loop """
#-------------------------------------------
#2. Recipt Loop
#-------------------------------------------
print("===2.Recipt Loop===")
for n in range(1,11):
    print(f"Recipt#{n}")
    print()

    """Even number"""
    #-----------------------------------------------------------
    # 3. Even numbers
# ---------------------------------------------------------------
print("=== 3. Even Numbers (1-20) ===")
for n in range(1, 21):
    if n % 2 == 0:
        print(n)

print()
"""Discount function"""
#--------------------------------------------------------------------
#4.Discount function
#-------------------------------------------------------------------
print("===6.Discount function===")

def apply_discount (price,percent=10):
    """Return the price after applying a percentage discount."""
    return price * (1 - percent / 100)
# Test with the default discount (10%)
print(f"Price 200, default discount: {apply_discount(200):.2f}")
# Test with an explicit discount
print(f"Price 200, 25% discount: {apply_discount(200, 25):.2f}\n")

"""countdown"""
#---------------------------------------------------------------
# 5. Countdown
# ---------------------------------------------------------------
print("=== 5. Countdown ===")

count = 5
while count >= 1:
    print(count)
    count -= 1

print("Liftoff!")
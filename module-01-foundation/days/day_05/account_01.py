class Account:
    def __init__(self, owner, number, balance=0.0):
        self.owner = owner
        self.number = number
        self.balance = float(balance)

    def deposit(self, amount):
        
        if amount <= 0:
            print("Action cancelled: Deposit amount must be a positive number.")
            return False
            
        self.balance += amount
        return True

    def withdraw(self, amount):

        if amount <= 0:
            print("Action cancelled: Withdrawal amount must be a positive number.")
            return False
        
        if self.balance - amount < 0:
            print(f"Transaction declined: Insufficient funds. (Current balance: ${self.balance:})")
            return False
            
        self.balance -= amount
        return True

    def statement(self):
        
        return (
            f"Account Owner:  {self.owner}\n"
            f"Account Number: {self.number}\n"
            f"Current Balance: ${self.balance:}"
        )
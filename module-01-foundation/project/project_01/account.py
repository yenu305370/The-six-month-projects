
class Account:
    def __init__(self, owner, account_number, balance):
        self.owner = owner
        self.account_number = account_number
        self.__balance = float(balance)

    @property
    def balance(self) -> float:
        return self.__balance

    def deposit(self, amount: float) -> float:
        if amount <= 0:
            raise ValueError("deposit amount must be positive")
            
        self.__balance += amount
        print(f"Successfully deposited {amount} ETB to account {self.account_number}")
        return self.__balance

    def withdraw(self, amount: float) -> float:
        if amount <= 0:
            raise ValueError("withdrawal amount must be positive")
        if amount > self.__balance:
            raise ValueError(f"insufficient funds — available balance is {self.__balance} ETB")
            
        self.__balance -= amount
        print(f"Successfully withdrew {amount} ETB from account {self.account_number}")
        return self.__balance

    def get_statement(self) -> str:
        
        lines = [
            
            f"Account Statement for {self.owner}",
            f"Account Number: {self.account_number}",
            f"Current Balance: {self.__balance} ETB",
            "-"  ]
        return "\n".join(lines)



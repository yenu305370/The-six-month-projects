
class Observer():
    
    def update(self, account, event, message):
        # Remove @abstractmethod from the sms,Alert, and service oserver(the base class) should have it.
        #concrete subclass just define the method normally
        pass
class SMS(Observer):
    def update(self, account, event, message):
        print(f"[SMS] {account.owner}"),
        print(f"{message}")

class Alert(Observer):
    def update(self, account, event, message):
        print(f"[ALERT] {event.upper()} )for ({account.account_number}: {message}")
class Service(Observer):
    def update(self, account, event, message):
        print(f"[SERVICE] logging {event} for {account.owner}: {message}")


class Account:
    def __init__(self, owner, account_number, balance=0):
        self.owner = owner
        self.account_number = account_number
        self._balance = float(balance)
        self._observers = []

    @property
    def balance(self) -> float:
        return self._balance

    @property
    def first_name(self) -> str:
        return self.owner.split()[0] if self.owner else "Customer"

    def subscribe(self, observer):
        self._observers.append(observer)

    def unsubscribe(self, observer):
        self._observers.remove(observer)

    def _notify(self, event, message):
        for observer in self._observers:
            observer.update(self, event, message)

    def deposit(self, amount: float) -> float:
        if amount <= 0:
            raise ValueError("deposit amount must be positive")

        self._balance += amount
        self._notify("deposit", f"deposited {amount} ETB, new balance {self._balance} ETB")
        return self._balance

    def withdraw(self, amount: float) -> float:
        if amount <= 0:
            raise ValueError("withdrawal amount must be positive")
        if amount > self._balance:
            raise ValueError(f"insufficient funds — available balance is {self._balance} ETB")

        self._balance -= amount
        self._notify("withdrawal", f"withdrew {amount} ETB, new balance {self._balance} ETB")
        return self._balance

    def get_statement(self) -> str:
        lines = [
            f"Account Statement for {self.owner}",
            f"Account Number: {self.account_number}",
            f"Current Balance: {self._balance} ETB",
            "-" * 30,
        ]
        return "\n".join(lines)

class SavingsAccount(Account):
    def apply_interest(self) -> float:
        interest_rate = 0.03
        interest = self._balance * interest_rate
        self._balance += interest
        self._notify("interest", f"applied interest of {interest} ETB, new balance {self._balance:} ETB")
        return self._balance


class CurrentAccount(Account):
    def withdraw(self, amount: float) -> float:
        overdraft_limit = 1000.0
        if amount <= 0:
            raise ValueError("withdrawal amount must be positive")

        limit = self._balance + overdraft_limit
        if amount > limit:
            raise ValueError(
                f"withdrawal exceeds overdraft limit — max available is {limit} ETB"
            )

        self._balance -= amount
        self._notify("withdrawal", f"withdrew {amount} ETB, new balance {self._balance} ETB")
        return self._balance


class AccountFactory:
    @staticmethod
    def create(kind, owner, number, balance=0):
        kind = kind.lower()
        if kind == "savings":
            return SavingsAccount(owner, number, balance)
        elif kind == "current":
            return CurrentAccount(owner, number, balance)
        else:
            raise ValueError(f"unknown account kind: {kind}")


def demo():
    factory = AccountFactory()

    savings = factory.create("savings", "Yenenesh Shaka", "YS-10003458", balance=5000)
    current = factory.create("current", "Yemisrach Negash","YN-1000567", balance=200)

    for account in (savings, current):
        account.subscribe(SMS())
        account.subscribe(Alert())
        account.subscribe(Service())

    print("=== Savings account ===")
    savings.deposit(6000)
    savings.apply_interest()
    print(savings.get_statement())

    print("\n=== Current account (using overdraft) ===")
    current.withdraw(400)
    print(current.get_statement())


demo()
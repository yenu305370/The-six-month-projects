
from abc import ABC, abstractmethod

class Account:
    def __init__(self, owner, account_number, balance=0):
        self.owner = owner
        self.account_number = account_number
        self._balance = float(balance)
        self._observers = []
        self.history = []  # stack of (kind, amount)
class Observer(ABC):
    @abstractmethod
    def update(self, account, event, message):
        pass

class SMS(Observer):
    def update(self, account, event, message):
        print(f"[SMS] {account.owner}")
        print(f"{message}")


class Alert(Observer):
    def update(self, account, event, message):
        print(f"[ALERT] {event.upper()} for {account.account_number}: {message}")


class Service(Observer):
    def update(self, account, event, message):
        print(f"[SERVICE] logging {event} for {account.owner}: {message}")
    @property
    def balance(self) -> float:
        return self._balance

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
        self.history.append(("deposit", amount))
        self._notify("deposit", f"deposited {amount} ETB, new balance {self._balance} ETB")
        return self._balance

    def withdraw(self, amount: float) -> float:
        if amount <= 0:
            raise ValueError("withdrawal amount must be positive")
        if amount > self._balance:
            raise ValueError(f"insufficient funds — available balance is {self._balance} ETB")

        self._balance -= amount
        self.history.append(("withdraw", amount))
        self._notify("withdrawal", f"withdrew {amount} ETB, new balance {self._balance} ETB")
        return self._balance

    def undo_last(self):

        if not self.history:
            return None

        kind, amount = self.history.pop()
        if kind == "deposit":
            self._balance -= amount
        elif kind == "withdraw":
            self._balance += amount
        elif kind == "interest":
            self._balance -= amount

        self._notify("undo", f"undid {kind} of {amount} ETB, new balance {self._balance} ETB")
        return (kind, amount)

    def get_statement(self) -> str:
        lines = [
            f"Account Statement for {self.owner}",
            f"Account Number: {self.account_number}",
            f"Current Balance: {self._balance} ETB",
            "-" * 30,
        ]
        return "\n".join(lines)

    def __repr__(self):
        return f"Account({self.account_number}, {self.owner}, balance={self._balance})"


class SavingsAccount(Account):
    def apply_interest(self) -> float:
        interest_rate = 0.03
        interest = self._balance * interest_rate
        self._balance += interest
        self.history.append(("interest", interest))
        self._notify("interest", f"applied interest of {interest} ETB, new balance {self._balance} ETB")
        return self._balance

class CurrentAccount(Account):
    def withdraw(self, amount) -> float:
        overdraft_limit = 1000.0
        if amount <= 0:
            raise ValueError("withdrawal amount must be positive")

        limit = self._balance + overdraft_limit
        if amount > limit:
            raise ValueError(
                f"withdrawal exceeds overdraft limit — max available is {limit} ETB"
            )

        self._balance -= amount
        self.history.append(("withdraw", amount))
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

class AccountRegistry:
    def __init__(self):
        self.by_number = {}   
        self.order = []       

    def add(self, acc):
        self.by_number[acc.account_number] = acc
        self.order.append(acc.account_number)

    def find(self, number):
        return self.by_number.get(number)    # O(1)

    def list_all(self):
        return [self.by_number[number] for number in self.order]

    def undo_last(self, number):
        acc = self.find(number)
        if acc is None:
            raise KeyError(f"no account with number {number!r}")
        return acc.undo_last()
    def find(self,number):
        return self.by_number.get(number)
def demo():
    registry = AccountRegistry()
    factory = AccountFactory()

    savings = factory.create("savings", "Yenenesh Shaka", "YS-10003458", balance=5000)
    current = factory.create("current", "Yemisrach Negash", "YN-1000567", balance=200)

    for account in (savings, current):
        account.subscribe(SMS())
        account.subscribe(Alert())
        account.subscribe(Service())
        registry.add(account)

    print("=== Savings account ===")
    savings.deposit(6000)
    savings.apply_interest()
    print(savings.get_statement())

    print("\n=== Current account (using overdraft) ===")
    current.withdraw(400)
    print(current.get_statement())

    print("\n=== Registry: list_all ===")
    for acc in registry.list_all():
        print(f"  {acc}")

    print("\n=== Registry: undo_last on savings ===")
    undone = registry.undo_last("YS-10003458")
    print(f"undid: {undone}")
    print(savings.get_statement())


demo()
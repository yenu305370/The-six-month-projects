"""
AddisBank — Interactive Banking Console
========================================
A menu-driven front end built on top of banking_system.py (Account /
SavingsAccount / CurrentAccount / BankConfig / AccountFactory /
AccountRegistry / Branch / bfs).

Run it with:
    python3 main.py
"""

from __future__ import annotations

import itertools
import shutil
import sys
from datetime import datetime
from typing import Callable, List, Optional

from Addis_Bank import (
    Account,
    AccountFactory,
    AccountRegistry,
    AuditLog,
    BankConfig,
    Branch,
    CurrentAccount,
    SavingsAccount,
    SMSAlert,
    bfs,
)


CANCEL_WORDS = {"cancel", "c", "back", "b"}


def term_width(default: int = 70) -> int:
    
    width = shutil.get_terminal_size((default, 20)).columns
    return max(48, min(width, 100))


def rule(char: str = "-") -> str:
    return char * term_width()


def banner(text: str) -> str:
    width = term_width()
    return f"\n{'=' * width}\n{text.center(width)}\n{'=' * width}"


class AddisBank:
    """Main interactive application."""

    def __init__(self):
        self.registry = AccountRegistry()
        self.transactions: List[dict] = []     # global running transaction log
        self.config = BankConfig()

        # shared observers wired onto every account created
        self.sms = SMSAlert()
        self.audit = AuditLog()

        # account-number generator: ACC0001, ACC0002, ...
        self._number_seq = itertools.count(1)

        # a small default branch tree (Day 9 structure), used by
        # branch_tree_overview(). New accounts are dropped into a branch
        # of the user's choosing.
        self.root_branch = Branch("AddisBank HQ")
        self.bole = Branch("Bole Branch")
        self.piassa = Branch("Piassa Branch")
        self.root_branch.children.extend([self.bole, self.piassa])
        self.branches = {
            "1": self.root_branch,
            "2": self.bole,
            "3": self.piassa,
        }

        self.menu_actions: List[tuple] = [
            ("1", "Create Account", self.create_account),
            ("2", "View All Accounts", self.view_all_accounts),
            ("3", "Find Account", self.find_account),
            ("4", "Top Accounts", self.top_accounts),
            ("5", "Deposit", self.deposit_money),
            ("6", "Withdraw", self.withdraw_money),
            ("7", "Check Balance", self.check_balance),
            ("8", "Transfer", self.transfer_money),
            ("9", "View Transaction History", self.view_transactions),
            ("10", "Add Interest (Savings only)", self.add_interest),
            ("11", "View Statistics", self.view_statistics),
            ("12", "Branch Tree Overview", self.branch_tree_overview),
            ("13", "Undo Last Transaction", self.undo_transaction),
            ("0", "Exit", None),
        ]
    
    def get_input(
            self, prompt, 
            input_type=str, validation: Optional[Callable] = None)):
        
        while True:
            raw = input(f"{prompt} (or 'cancel'): ").strip()
            if raw.lower() in CANCEL_WORDS:
                print("Cancelled.")
                return None
            if raw == "":
                print("  ! This field can't be empty.")
                continue

            try:
                if input_type is int:
                    value = int(raw)
                elif input_type is float:
                    value = float(raw)
                else:
                    value = raw
            except ValueError:
                print(f"  ! Please enter a valid {input_type.__name__}.")
                continue

            if validation is not None:
                ok, message = validation(value)
                if not ok:
                    print(f"  ! {message}")
                    continue

            return value
    
    def show_menu(self):
        print(banner("ADDISBANK"))
        width = term_width()
        
        two_col = width >= 70
        rows = self.menu_actions
        if two_col:
            half = (len(rows) + 1) // 2
            left, right = rows[:half], rows[half:]
            for i in range(len(left)):
                l = f"{left[i][0]:>2}. {left[i][1]}"
                r = f"{right[i][0]:>2}. {right[i][1]}" if i < len(right) else ""
                print(f"{l:<38}{r}")
        else:
            for code, label, _ in rows:
                print(f"{code:>2}. {label}")
        print(rule())

    def run(self):
        print(banner("Welcome to AddisBank"))
        print("Type the menu number to choose an action, or 'cancel' any time".center(term_width()))
        actions = {code: action for code, _, action in self.menu_actions}

        while True:
            self.show_menu()
            try:
                choice = input("Select an option: ").strip()
            except (EOFError, KeyboardInterrupt):
                print("\nExiting AddisBank. Goodbye!")
                break

            if choice == "0" or choice.lower() in ("exit", "quit", "q"):
                print("\nThank you for banking with AddisBank. Goodbye!")
                break

            action = actions.get(choice)
            if action is None:
                print("  ! Not a valid option, please choose from the menu.")
                continue

            try:
                action()
            except (EOFError, KeyboardInterrupt):
                print("\n(Action cancelled)")
            except Exception as e:                      
                print(f"  ! Unexpected error: {e}")
    
    def _new_account_number(self, kind: str) -> str:
        prefix = {"savings": "SAV", "current": "CUR", "basic": "BAS"}[kind]
        return f"{prefix}{next(self._number_seq):04d}"

    def _log(self, action: str, **details):
        self.transactions.append({
            "type": action,
            "timestamp": datetime.now().isoformat(timespec="seconds"),
            **details,
        })

    def _prompt_account(self, prompt="Account number") -> Optional[Account]: # type: ignore
        number = self.get_input(prompt, str)
        if number is None:
            return None
        acc = self.registry.find(number)
        if acc is None:
            print(f"  ! No account found with number '{number}'.")
            return None
        return acc

    def _positive_amount(self, value):
        return (value > 0, "Amount must be positive.")
    def create_account(self):
        print(banner("Create Account"))
        print("Account types: 1) Savings  2) Current  3) Basic")
        type_choice = self.get_input(
            "Choose type (1/2/3)", str,
            lambda v: (v in ("1", "2", "3"), "Enter 1, 2, or 3.")
        )
        if type_choice is None:
            return
        kind = {"1": "savings", "2": "current", "3": "basic"}[type_choice]

        owner = self.get_input("Owner name", str)
        if owner is None:
            return

        balance = self.get_input(
            "Initial balance", float,
            lambda v: (v >= 0, "Initial balance can't be negative.")
        )
        if balance is None:
            return

        number = self._new_account_number(kind)
        acc = AccountFactory.create(kind, owner, number, balance)
        acc.subscribe(self.sms)
        acc.subscribe(self.audit)
        self.registry.add(acc)

        print("\nWhich branch should this account belong to?")
        for code, br in self.branches.items():
            print(f"  {code}) {br.name}")
        branch_choice = self.get_input(
            "Branch", str,
            lambda v: (v in self.branches, "Choose one of the listed branch numbers.")
        )
        branch = self.branches[branch_choice] if branch_choice else self.bole
        branch.accounts.append(acc)

        self._log("create_account", account=number, owner=owner, kind=kind, balance=balance)
        print(f"\nAccount created: {number} ({kind}) for {owner}, balance {balance}, "
              f"branch: {branch.name}")
    
    def view_all_accounts(self):
        print(banner("All Accounts"))
        accounts = self.registry.list_all()
        if not accounts:
            print("No acc.")
            return
        for acc in accounts:
            acc.statement()
        total = sum(a.balance for a in accounts)
        print(rule())
        print(f"Total accounts: {len(accounts)}  |  Total balance: {total}")
    def find_account(self):
        print(banner("Find Account"))
        acc = self._prompt_account()
        if acc:
            acc.statement()
    
    def top_accounts(self):
        print(banner("Top Accounts"))
        n = self.get_input(
            "How many accounts to show", int,
            lambda v: (v > 0, "Enter a positive number.")
        )
        if n is None:
            return
        top = self.registry.top_by_balance(n)
        if not top:
            print("No accounts yet.")
            return
        for rank, acc in enumerate(top, start=1):
            print(f"{rank:>2}. {acc.account_number:<10} {acc.owner:<15} "
                  f"{acc.balance:>12}")
    
    def deposit_money(self):
        print(banner("Deposit"))
        acc = self._prompt_account()
        if acc is None:
            return
        amount = self.get_input("Amount to deposit", float, self._positive_amount)
        if amount is None:
            return
        acc.deposit(amount)
        self._log("deposit", account=acc.account_number, amount=amount)
        print(f"Deposited {amount}. New balance: {acc.balance}")

    
    def withdraw_money(self):
        print(banner("Withdraw"))
        acc = self._prompt_account()
        if acc is None:
            return
        amount = self.get_input("Amount to withdraw", float, self._positive_amount)
        if amount is None:
            return
        try:
            acc.withdraw(amount)          
        except ValueError as e:
            print(f"  ! {e}")
            return
        self._log("withdraw", account=acc.account_number, amount=amount)
        print(f"Withdrew {amount}. New balance: {acc.balance}")

    
    def check_balance(self):
        print(banner("Check Balance"))
        acc = self._prompt_account()
        if acc:
            print(f"{acc.account_number} ({acc.owner}): {acc.balance}")
    
    def transfer_money(self):
        print(banner("Transfer"))
        src = self._prompt_account("From account number")
        if src is None:
            return
        dst = self._prompt_account("To account number")
        if dst is None:
            return
        if src.account_number == dst.account_number:
            print("  ! Source and destination accounts must be different.")
            return

        amount = self.get_input("Amount to transfer", float, self._positive_amount)
        if amount is None:
            return

        try:
            src.withdraw(amount)          # raises before touching dst if it fails
        except ValueError as e:
            print(f"  ! Transfer failed: {e}")
            return

        dst.deposit(amount)
        self._log("transfer", frm=src.account_number, to=dst.account_number, amount=amount)
        print(f"Transferred {amount} from {src.account_number} to {dst.account_number}.")
        print(f"  {src.account_number} balance: {src.balance}")
        print(f"  {dst.account_number} balance: {dst.balance}")

    
    def view_transactions(self):
        print(banner("Transaction History"))
        acc = self._prompt_account()
        if acc is None:
            return
        if not acc.history:
            print("No transactions yet for this account.")
            return
        print(f"{'Time':<20}{'Type':<12}{'Amount':>12}{'Balance':>14}")
        print(rule())
        for tx in acc.history:
            print(f"{tx['timestamp']:<20}{tx['type']:<12}{tx['amount']:>12}"
                  f"{tx['balance_after']:>14.}")

    
    def add_interest(self):
        print(banner("Add Interest"))
        acc = self._prompt_account()
        if acc is None:
            return
        if not isinstance(acc, SavingsAccount):
            print("  ! Interest can only be applied to Savings accounts.")
            return
        before = acc.balance
        acc.add_interest()
        gained = acc.balance - before
        self._log("interest", account=acc.account_number, amount=gained)
        print(f"Interest added: {gained}. New balance: {acc.balance}")

    
    def view_statistics(self):
        print(banner("Statistics"))
        accounts = self.registry.list_all()
        if not accounts:
            print("No accounts yet.")
            return
        total = sum(a.balance for a in accounts)
        average = total / len(accounts)

        breakdown = {}
        for a in accounts:
            breakdown[type(a).__name__] = breakdown.get(type(a).__name__, 0) + 1

        print(f"Total accounts : {len(accounts)}")
        print(f"Total balance  : {total}")
        print(f"Average balance: {average}")
        print("\nBy account type:")
        for kind, count in breakdown.items():
            print(f"  {kind:<16}{count}")
    
    def branch_tree_overview(self):
        print(banner("Branch Tree Overview"))

        def show(branch: Branch, depth: int = 0):
            indent = "  " * depth
            print(f"{indent}- {branch.name}: {branch.total_balance()} "
                 f"({len(branch.accounts)} account(s))")
            for child in branch.children:
                show(child, depth + 1)

        show(self.root_branch)

        # demonstrate the BFS transfer-graph traversal referenced in Day 9
        transfer_graph = {
            self.root_branch.name: [self.bole.name, self.piassa.name],
            self.bole.name: [],
            self.piassa.name: [],
        }
        order = bfs(transfer_graph, self.root_branch.name)
        print(f"\nBFS visiting order from '{self.root_branch.name}': {order}")
    
    def undo_transaction(self):
        print(banner("Undo Last Transaction"))
        acc = self._prompt_account()
        if acc is None:
            return
        undone = self.registry.undo_last(acc.account_number)
        if undone is None:
            print("  ! Nothing to undo for this account.")
            return
        self._log("undo", account=acc.account_number, reversed=undone["type"], amount=undone["amount"])
        print(f"Reversed a {undone['type']} of {undone['amount']}. "
              f"New balance: {acc.balance}")


if __name__ == "__main__":
    app = AddisBank()
    app.run()
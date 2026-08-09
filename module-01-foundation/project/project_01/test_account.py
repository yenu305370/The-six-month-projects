from account import Account

def test_account_functionality():
    
    Account1 = Account("Abebe", "100088564734", 5000)

    print(f"Initial balance: {Account1.balance} ETB")
    
    Account1.deposit(500)
    # Added 'assert' here to make this a valid test assertion
    assert Account1.balance == 5500.0, "Deposit failed!"
    print(f"Balance after deposit: {Account1.balance} ETB")
    
    Account1.withdraw(200)
    # Added 'assert' here as well
    assert Account1.balance == 5300.0, "Withdrawal failed!"
    print(f"Balance after withdrawal: {Account1.balance} ETB")
    
test_account_functionality()
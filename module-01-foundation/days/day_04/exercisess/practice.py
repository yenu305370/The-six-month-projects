class Book:
    def __init__(self, title: str, author: str, pages: int):
        self.title = title
        self.author = author
        self.pages = pages

    def __str__(self) -> str:
        return f"'{self.title}' by {self.author}, {self.pages} pages"


class Product:
    def __init__(self, name: str, price: float, quantity: int):
        self.name = name
        self.price = float(price)
        self._quantity = quantity  # Single underscore is pythonic for internal use

    @property
    def quantity(self) -> int:
        return self._quantity

    @quantity.setter
    def quantity(self, value: int):
        if value < 0:
            raise ValueError("quantity cannot be negative")
        self._quantity = value

    def restock(self, amount: int):
        self.quantity += amount

    def sell(self, amount: int):
        if amount > self._quantity:
            raise ValueError(f"cannot sell {amount} units — only {self._quantity} in stock")
        self.quantity -= amount


if __name__ == "__main__":
    # Test book formatting
    b1 = Book("1984", "George Orwell", 328)
    b2 = Book("Dune", "Frank Herbert", 412)
    print(b1)
    print(b2)

    # Test product inventory logic
    item = Product("Pen", 10.0, 50)
    item.sell(20)
    print(f"Remaining pens: {item.quantity}")

    try:
        item.sell(100)
    except ValueError as err:
        print(f"Transaction blocked: {err}")

    # Verify instance independence
    p1 = Product("Pencil", 5.0, 100)
    p2 = Product("Eraser", 3.0, 30)
    print(f"Inventory status: {item.quantity} pens, {p1.quantity} pencils, {p2.quantity} erasers")
# day_06/practice.py

from abc import ABC, abstractmethod

PI = 3.14159265358979


# 1. SRP — building, saving, and emailing a report are three separate
# jobs, so they get three separate classes instead of one that does it all.

class ReportBuilder:
    def __init__(self, title, lines):
        self.title = title
        self.lines = lines

    def build(self):
        body = "\n".join(self.lines)
        return f"{self.title}\n{'-' * len(self.title)}\n{body}"

class ReportSaver:
    def save(self, content, path):
        with open(path, "w") as f:
            f.write(content)
        return path

class ReportMailer:
    def send(self, content, address):
        print(f"[mailer] sending report to {address}...")
        print(f"[mailer] preview: {content[:30]}...")


def demo_srp():
    print("\n=== 1. SRP ===")
    builder = ReportBuilder("Sales Report", ["Q1"])
    content = builder.build()

    saver = ReportSaver()
    path = saver.save(content, "day06/sales_repor.txt")
    print(f"saved to: {path}")

    mailer = ReportMailer()
    mailer.send(content, "boss@company.com")


# 2. OCP — each shape knows how to compute its own area, so adding a
# new shape later means adding a new class, not editing an if/elif chain.

class Shape(ABC):
    @abstractmethod
    def area(self):
        pass


class Circle(Shape):
    def __init__(self, radius):
        self.radius = radius

    def area(self):
        return PI * self.radius ** 2


class Square(Shape):
    def __init__(self, side):
        self.side = side

    def area(self):
        return self.side ** 2


class Triangle(Shape):
    def __init__(self, base, height):
        self.base = base
        self.height = height

    def area(self):
        return 0.5 * self.base * self.height


def demo_ocp():
    print("\n=== 2. OCP ===")
    shapes = [Circle(3), Square(4), Triangle(6, 5)]
    for shape in shapes:
        print(f"{type(shape).__name__}: area = {shape.area():.2f}")


# 3. Singleton — no matter how many times AppSettings() is called,
# everyone shares the same instance.

class AppSettings:
    _instance = None

    def __new__(cls, *args, **kwargs):
        if cls._instance is None:
            cls._instance = super().__new__(cls)
            cls._instance.currency = "ETB"
        return cls._instance


def demo_singleton():
    print("\n=== 3. Singleton ===")
    a = AppSettings()
    b = AppSettings()
    print(f"a.currency = {a.currency}, b.currency = {b.currency}")
    print(f"a is b: {a is b}")

    a.currency = "USD"
    print(f"after changing a.currency -> b.currency = {b.currency}")


# 4. Factory — one method decides which shape class to build, so
# calling code just asks for a "kind" without knowing the class names.

class ShapeFactory:
    @staticmethod
    def create(kind, **kwargs):
        kind = kind.lower()
        if kind == "circle":
            return Circle(kwargs.get("radius", 1))
        elif kind == "square":
            return Square(kwargs.get("side", 1))
        elif kind == "triangle":
            return Triangle(kwargs.get("base", 1), kwargs.get("height", 1))
        else:
            raise ValueError(f"unknown shape kind: {kind}")


def demo_factory():
    print("\n=== 4. Factory ===")
    factory = ShapeFactory()
    c = factory.create("circle", radius=2)
    s = factory.create("square", side=5)
    t = factory.create("triangle", base=4, height=3)

    for shape in (c, s, t):
        print(f"{type(shape).__name__}: area = {shape.area():.2f}")


# 5. Observer — NewsAgency keeps a list of subscribers and pings each
# one whenever there's news to publish.

class NewsAgency:
    def __init__(self):
        self._subscribers = []

    def subscribe(self, subscriber):
        self._subscribers.append(subscriber)

    def unsubscribe(self, subscriber):
        self._subscribers.remove(subscriber)

    def publish(self, news):
        print(f"[NewsAgency] publishing: {news}")
        for subscriber in self._subscribers:
            subscriber.update(news)


class EmailSubscriber:
    def __init__(self, name):
        self.name = name

    def update(self, news):
        print(f"  -> {self.name} got an email alert: {news}")


class SMSSubscriber:
    def __init__(self, name):
        self.name = name

    def update(self, news):
        print(f"  -> {self.name} got a text message: {news}")


def demo_observer():
    print("\n=== 5. Observer ===")
    agency = NewsAgency()
    agency.subscribe(EmailSubscriber("Abel"))
    agency.subscribe(SMSSubscriber("Sara"))

    agency.publish("Ethiopia wins the match!")
    agency.publish("Coffee prices are up this week.")


if __name__ == "__main__":
    demo_srp()
    demo_ocp()
    demo_singleton()
    demo_factory()
    demo_observer()
from abc import ABC, abstractmethod


class Vehicle(ABC):
    def __init__(self, make: str, model: str):
        self.make = make
        self.model = model

    def describe(self) -> str:
        return f"{self.make} {self.model}"

    def __str__(self) -> str:
        return self.describe()

    @property
    @abstractmethod
    def wheels(self) -> int:
        pass


class Car(Vehicle):
    @property
    def wheels(self) -> int:
        return 4


class Truck(Vehicle):
    def __init__(self, make: str, model: str, capacity: float):
        super().__init__(make, model)
        self.capacity = capacity

    def describe(self) -> str:
        
        return f"{self.make} {self.model} ({self.capacity}t capacity)"

    @property
    def wheels(self) -> int:
        return 6


if __name__ == "__main__":
    
    inventory = [
        Car("Toyota", "Yaris"),
        Car("Hyundai", "i10"),
        Truck("Isuzu", "NQR", capacity=4.5),
        Truck("Scania", "R500", capacity=18.0),
    ]

    for item in inventory:
        print(f"{item} - {item.wheels} wheels")
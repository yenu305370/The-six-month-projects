# day_07/practice for the given exercises
import time
from collections import deque


<<<<<<< HEAD
# 1. Name the Big-O
=======

# 1. Name the Big-O

>>>>>>> e9093b194b61ba8005af6de3d7ba8804e6ffbc9f
# Five short snippets, each with its Big-O as a comment and a one-line
# explanation of why. No timing needed here — this is about reading
# the shape of the code.

def snippet_list_index(items, i):
    return items[i]
    # O(1) — a list is backed by a contiguous array, so indexing
    # jumps straight to the memory address; it doesn't matter how
    # big the list is or which index you ask for.


def snippet_single_loop(items):
    total = 0
    for x in items:
        total += x
    return total
    # O(n) — the loop visits every element exactly once, so the work
    # grows linearly with the size of the input.


def snippet_nested_loop(items):
    pairs = []
    for a in items:
        for b in items:
            pairs.append((a, b))
    return pairs
    # O(n^2) — for every element in the outer loop, the inner loop
    # scans the whole list again, so the work is n * n.


def snippet_dict_lookup(d, key):
    return d.get(key)
    # O(1) — a dict is a hash table; the key's hash tells Python
    # almost exactly where to look, independent of how many entries
    # the dict holds (on average — a bad hash distribution could be
    # worse, but that's not the normal case).


def snippet_binary_search(sorted_items, target):
    lo, hi = 0, len(sorted_items) - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        if sorted_items[mid] == target:
            return mid
        elif sorted_items[mid] < target:
            lo = mid + 1
        else:
            hi = mid - 1
    return -1
    # O(log n) — the search space is cut in half on every iteration,
    # so the number of steps grows with log base 2 of n, not n itself.


def demo_big_o():
    print("=== 1. Name the Big-O ===")
    nums = [5, 3, 8, 1, 9, 2]
    print(f"list index: {snippet_list_index(nums, 2)}")
    print(f"single loop sum: {snippet_single_loop(nums)}")
    print(f"nested loop pairs (first 3): {snippet_nested_loop(nums)[:3]}...")
    print(f"dict lookup: {snippet_dict_lookup({'a': 1, 'b': 2}, 'b')}")
    print(f"binary search index: {snippet_binary_search(sorted(nums), 8)}")


<<<<<<< HEAD
=======

>>>>>>> e9093b194b61ba8005af6de3d7ba8804e6ffbc9f
# 2. List vs. dict lookup

# Build a list and a dict of 100,000 fake account numbers, then time
# how long it takes to find one near the end in each. The list search
# has to scan almost every element (O(n)); the dict jumps straight to
# it (O(1)).

def demo_list_vs_dict():
    print("\n=== 2. List vs. dict lookup ===")
    n = 100_000
    account_numbers = [f"ACC{i:06d}" for i in range(n)]
    account_dict ={"account_numbers"},

    target = f"ACC{n - 10:06d}"  # near the end, worst case for a list scan

    start = time.perf_counter()
    found_in_list = target in account_numbers
    list_time = time.perf_counter() - start

    start = time.perf_counter()
    found_in_dict = target in account_dict
    dict_time = time.perf_counter() - start

    print(f"list search:  found={found_in_list}, time={list_time:.6f}s")
    print(f"dict search:  found={found_in_dict}, time={dict_time:.6f}s")
    print(f"dict was ~{list_time / dict_time:.0f}x faster")



# 3. Build a stack

# A Stack with push/pop/peek, backed by a plain Python list. Used here
# to reverse a list of names: push everything on, then pop it all back
# off — LIFO order naturally reverses the sequence.

class Stack:
    def __init__(self):
        self._items = []

    def push(self, item):
        self._items.append(item)

    def pop(self):
        if not self._items:
            raise IndexError("pop from empty stack")
        return self._items.pop()

    def peek(self):
        if not self._items:
            raise IndexError("peek at empty stack")
        return self._items[-1]

    def is_empty(self):
        return len(self._items) == 0

    def __len__(self):
        return len(self._items)


def reverse_with_stack(names):
    stack = Stack()
    for name in names:
        stack.push(name)

    reversed_names = []
    while not stack.is_empty():
        reversed_names.append(stack.pop())
    return reversed_names


def demo_stack():
    print("\n=== 3. Build a stack ===")
    names = ["Abel", "Sara", "Tewodros", "Meron", "Yonas"]
    print(f"original: {names}")
    print(f"reversed: {reverse_with_stack(names)}")


<<<<<<< HEAD
=======

>>>>>>> e9093b194b61ba8005af6de3d7ba8804e6ffbc9f
# 4. Build a queue

# collections.deque gives O(1) appends/pops from both ends, which is
# exactly what a FIFO service line needs (a plain list.pop(0) would be
# O(n) since everything else has to shift over).

def demo_queue():
    print("\n=== 4. Build a queue ===")
    line = deque()

    customers = ["Abel", "Sara", "Tewodros", "Meron", "Yonas"]
    for customer in customers:
        line.append(customer)  # enqueue at the back
        print(f"{customer} joined the line")

    print("\nserving customers in order:")
    while line:
        customer = line.popleft()  # serve from the front
        print(f"  now serving: {customer}")



# 5. Singly linked list

# A minimal Node + LinkedList with push_front (O(1) — just rewires the
# head pointer) and print_all (O(n) — has to walk every node).

class Node:
    def __init__(self, value, next=None):
        self.value = value
        self.next = next


class LinkedList:
    def __init__(self):
        self.head = None

    def push_front(self, value):
        self.head = Node(value, next=self.head)

    def print_all(self):
        values = []
        current = self.head
        while current is not None:
            values.append(current.value)
            current = current.next
        print(" -> ".join(str(v) for v in values) if values else "(none)")


def demo_linked_list():
    print("\n=== 5. Singly linked list ===")
    ll = LinkedList()
    for name in ["Abel", "Sara", "Tewodros"]:
        ll.push_front(name)
        ll.print_all()  # show the chain growing at the front each time


def main():
    demo_big_o()
    demo_list_vs_dict()
    demo_stack()
    demo_queue()
    demo_linked_list()

main()


#Day 09 Practice

import heapq
from collections import deque

class Node:
    def __init__(self, value):
        self.value = value
        self.left = None
        self.right = None


def insert(root, value):
    
    if root is None:
        return Node(value)
    if value < root.value:
        root.left = insert(root.left, value)
    elif value > root.value:
        root.right = insert(root.right, value)
    return root


def in_order(node, out=None):
    
    if out is None:
        out = []
    if node is not None:
        in_order(node.left, out)
        out.append(node.value)
        in_order(node.right, out)
    return out


def demo_bst():
    print("=== 1. Build a BST ===")
    balances = [500, 250, 900, 100, 300, 800, 950, 275]
    root = None
    for b in balances:
        root = insert(root, b)

    print("Inserted:", balances)
    print("In-order (sorted):", in_order(root))


def height(node):
    
    if node is None:
        return 0
    return 1 + max(height(node.left), height(node.right))

def demo_height():
    print("\n=== 2. Tree depth ===")
    root = None
    for b in [500, 250, 900, 100, 300, 800, 950, 275]:
        root = insert(root, b)
    print("Height of the BST built above:", height(root))
    
    empty = None
    single = Node(42)
    left_chain = None
    for v in [5, 4, 3, 2, 1]:   
        left_chain = insert(left_chain, v)

    print("Height of empty tree:", height(empty))
    print("Height of single node:", height(single))
    print("Height of 5-node left-leaning chain:", height(left_chain))

def bfs(graph, start):
    
    visited = {start}
    queue = deque([start])
    while queue:
        node = queue.popleft()
        for neighbor in graph.get(node, []):
            if neighbor not in visited:
                visited.add(neighbor)
                queue.append(neighbor)
    return visited


def bfs_order(graph, start):
    
    visited = {start}
    order = []
    queue = deque([start])
    while queue:
        node = queue.popleft()
        order.append(node)
        for neighbor in graph.get(node, []):
            if neighbor not in visited:
                visited.add(neighbor)
                queue.append(neighbor)
    return order

def demo_bfs(graph, start):
    print("\n=== 3. Graph BFS ===")
    reachable = bfs(graph, start)
    print(f"Vertices reachable from '{start}':", reachable)
    print(f"BFS visit order from '{start}':", bfs_order(graph, start))


# 4. Graph DFS

def dfs(graph, start, visited=None, order=None):
    
    if visited is None:
        visited = set()
    if order is None:
        order = []

    visited.add(start)
    order.append(start)
    for neighbor in graph.get(start, []):
        if neighbor not in visited:
            dfs(graph, neighbor, visited, order)
    return order


def demo_dfs(graph, start):
    print("\n=== 4. Graph DFS ===")
    dfs_visit_order = dfs(graph, start)
    bfs_visit_order = bfs_order(graph, start)
    print(f"DFS visit order from '{start}':", dfs_visit_order)
    print(f"BFS visit order from '{start}':", bfs_visit_order)
    print("Same set of vertices reached?",
          set(dfs_visit_order) == set(bfs_visit_order))
    print("Same order?", dfs_visit_order == bfs_visit_order)

# 5. Priority queue

def demo_priority_queue():
    print("\n=== 5. Priority queue ===")
    tasks = [
        (3, "file quarterly report"),
        (1, "stop the server fire"),
        (5, "restock the snack drawer"),
        (2, "reply to the client email"),
        (4, "review pull request"),
    ]

    heap = []
    print("Pushing in this order:")
    for priority, task in tasks:
        print(f"  push ({priority}, {task!r})")
        heapq.heappush(heap, (priority, task))

    print("\nPopping (should come out in priority order):")
    while heap:
        priority, task = heapq.heappop(heap)
        print(f"  ({priority}, {task!r})")



if __name__ == "__main__":
    demo_bst()
    demo_height()

    graph = {
        "A": ["B", "C"],
        "B": ["D"],
        "C": ["D", "E"],
        "D": ["F"],
        "E": ["F"],
        "F": [],
        "G": ["H"],   
        "H": [],
    }
    demo_bfs(graph, "A")
    demo_dfs(graph, "A")

    demo_priority_queue()
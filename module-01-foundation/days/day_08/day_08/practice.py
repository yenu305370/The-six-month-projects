# Recursive function to sum a list of numbers
def total(nums):
    # Base case: if the list is empty, the sum is 0
    if not nums:
        return 0
    # Recursive case: first element + sum of the rest of the list
    return nums[0] + total(nums[1:])


# Recursive function to print n down to 1
def count_down(n):
    # Base case: stop when n falls below 1
    if n < 1:
        return
    print(n)
    # Recursive case: call with n - 1
    count_down(n - 1)


# Testing Exercise 1

print("--- 1. Recursive Sum & Count Down ---")
print("Sum of [1, 2, 3, 4, 5]:", total([1, 2, 3, 4, 5]))
print("Counting down from 3:")
count_down(3)

# Binary search implementation on a sorted list
def binary_search(items, target):
    left = 0
    right = len(items) - 1

    while left <= right:
        mid = (left + right) // 2

        if items[mid] == target:
            return mid  # Target found, return its index
        elif items[mid] < target:
            left = mid + 1  # Discard left half
        else:
            right = mid - 1  # Discard right half

    return -1  # Target not found


# Testing Exercise 2 with sorted balances

print("\n--- 2. Binary Search ---")
sorted_balances = [100.0, 250.5, 500.0, 1200.0, 5000.0]
target_val = 500.0
result_index = binary_search(sorted_balances, target_val)
print(f"Balances: {sorted_balances}")
print(f"Index of {target_val}: {result_index}")


# Merge helper function to combine two sorted lists
#left, right
def merge(left, right):
    sorted_result = []
    i = j = 0

    while i < len(left) and j < len(right):
        if left[i] <= right[j]:
            sorted_result.append(left[i])
            i += 1
        else:
            sorted_result.append(right[j])
            j += 1

    # Append any remaining elements
    sorted_result.extend(left[i:])
    sorted_result.extend(right[j:])
    return sorted_result


# Merge sort main function
def merge_sort(items):
    # Base case: lists with 0 or 1 element are already sorted
    if len(items) <= 1:
        return items

    mid = len(items) // 2
    left_half = merge_sort(items[:mid])
    right_half = merge_sort(items[mid:])

    return merge(left_half, right_half)


# Testing Exercise 3
print("\n--- 3. Merge Sort ---")
random_list = [38, 27, 43, 3, 9, 82, 10]
sorted_output = merge_sort(random_list)
print(f"Original random list: {random_list}")
print(f"Merge sorted list:    {sorted_output}")
print(f"Matches Python's sorted(): {sorted_output == sorted(random_list)}")

# Testing Exercise 4: Sorting (name, balance) tuples descending by balance
print("\n--- 4. Sort with a Key ---")
accounts = [("Abebe", 5000.0), ("Kebede", 1200.5), ("Tigist", 8500.2)]

# Sort using sorted() with a lambda key targeting the balance (index 1), descending order
sorted_accounts = sorted(accounts, key=lambda x: x[1], reverse=True)

print("Original accounts:", accounts)
print("Sorted descending by balance:", sorted_accounts)
# Testing Exercise 4:
#  Sorting (name, balance) tuples descending by balance
print("\n--- 4. Sort with a Key ---")
accounts = [("Abebe", 5000.0), ("Kebede", 1200.5), ("Tigist", 8500.2)]

# Sort using sorted() with a lambda key targeting the balance (index 1), descending order
sorted_accounts = sorted(accounts, key=lambda x: x[1], reverse=True)

print("Original accounts:", accounts)
print("Sorted descending by balance:", sorted_accounts)
# Two pointers technique to check if two values sum up to the target in a sorted list
def has_pair(nums, target):
    left = 0
    right = len(nums) - 1

    while left < right:
        current_sum = nums[left] + nums[right]

        if current_sum == target:
            return True
        elif current_sum < target:
            left += 1  # Need a larger sum, move left pointer right
        else:
            right -= 1  # Need a smaller sum, move right pointer left

    return False


# Testing Exercise 5
print("\n--- 5. Two Pointers ---")
sorted_nums = [1, 2, 4, 6, 8, 9, 14]
target_sum = 10
print(f"List: {sorted_nums}, Target: {target_sum}")
print(f"Has pair summing to target? {has_pair(sorted_nums, target_sum)}")


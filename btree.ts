/**
 * B-Tree Implementation in TypeScript
 *
 * A B-tree is a self-balancing tree data structure that maintains sorted data
 * and allows searches, insertions, and deletions in logarithmic time.
 *
 * Key properties:
 * - Each node can have multiple keys and children
 * - All leaves are at the same depth (balanced)
 * - Minimum degree 't' determines min/max keys per node:
 *   - Each node (except root) has at least (t-1) keys
 *   - Each node can have at most (2t-1) keys
 * - Keys within nodes are stored in sorted order
 */

class BTreeNode<K, V> {
  keys: K[] = [];
  values: V[] = [];
  children: BTreeNode<K, V>[] = [];
  isLeaf: boolean = true;

  constructor(isLeaf: boolean = true) {
    this.isLeaf = isLeaf;
  }
}

class BTree<K, V> {
  private root: BTreeNode<K, V>;
  private t: number; // Minimum degree (min number of keys = t-1)
  private compareFunc: (a: K, b: K) => number;

  /**
   * Creates a new B-tree
   * @param t Minimum degree - each node (except root) must have at least t-1 keys
   * @param compareFunc Comparison function for keys (returns <0, 0, or >0)
   */
  constructor(t: number = 3, compareFunc?: (a: K, b: K) => number) {
    this.t = t;
    this.root = new BTreeNode<K, V>(true);

    // Default comparison function
    this.compareFunc = compareFunc || ((a, b) => {
      if (a < b) return -1;
      if (a > b) return 1;
      return 0;
    });
  }

  /**
   * Searches for a key in the B-tree
   * Returns the value if found, undefined otherwise
   */
  search(key: K): V | undefined {
    return this.searchNode(this.root, key);
  }

  private searchNode(node: BTreeNode<K, V>, key: K): V | undefined {
    let i = 0;

    // Find the first key greater than or equal to the search key
    while (i < node.keys.length && this.compareFunc(key, node.keys[i]) > 0) {
      i++;
    }

    // Check if we found the key
    if (i < node.keys.length && this.compareFunc(key, node.keys[i]) === 0) {
      return node.values[i];
    }

    // If this is a leaf node, key doesn't exist
    if (node.isLeaf) {
      return undefined;
    }

    // Recursively search the appropriate child
    return this.searchNode(node.children[i], key);
  }

  /**
   * Inserts a key-value pair into the B-tree
   */
  insert(key: K, value: V): void {
    const root = this.root;

    // If root is full, split it
    if (root.keys.length === 2 * this.t - 1) {
      const newRoot = new BTreeNode<K, V>(false);
      newRoot.children.push(this.root);
      this.splitChild(newRoot, 0);
      this.root = newRoot;
    }

    this.insertNonFull(this.root, key, value);
  }

  private insertNonFull(node: BTreeNode<K, V>, key: K, value: V): void {
    let i = node.keys.length - 1;

    if (node.isLeaf) {
      // Insert key in sorted order
      node.keys.push(key);
      node.values.push(value);

      // Sort by moving elements
      while (i >= 0 && this.compareFunc(key, node.keys[i]) < 0) {
        node.keys[i + 1] = node.keys[i];
        node.values[i + 1] = node.values[i];
        i--;
      }

      node.keys[i + 1] = key;
      node.values[i + 1] = value;
    } else {
      // Find child to insert into
      while (i >= 0 && this.compareFunc(key, node.keys[i]) < 0) {
        i--;
      }
      i++;

      // Split child if it's full
      if (node.children[i].keys.length === 2 * this.t - 1) {
        this.splitChild(node, i);

        if (this.compareFunc(key, node.keys[i]) > 0) {
          i++;
        }
      }

      this.insertNonFull(node.children[i], key, value);
    }
  }

  /**
   * Splits a full child node
   * @param parent The parent node
   * @param index Index of the child to split
   */
  private splitChild(parent: BTreeNode<K, V>, index: number): void {
    const t = this.t;
    const fullChild = parent.children[index];
    const newChild = new BTreeNode<K, V>(fullChild.isLeaf);

    // Move the second half of keys/values to new node
    newChild.keys = fullChild.keys.splice(t);
    newChild.values = fullChild.values.splice(t);

    // Move the middle key up to parent
    const middleKey = fullChild.keys.pop()!;
    const middleValue = fullChild.values.pop()!;

    // Move children if not a leaf
    if (!fullChild.isLeaf) {
      newChild.children = fullChild.children.splice(t);
    }

    // Insert middle key into parent
    parent.keys.splice(index, 0, middleKey);
    parent.values.splice(index, 0, middleValue);
    parent.children.splice(index + 1, 0, newChild);
  }

  /**
   * Prints the B-tree structure (for debugging/visualization)
   */
  print(): void {
    this.printNode(this.root, 0);
  }

  private printNode(node: BTreeNode<K, V>, level: number): void {
    const indent = "  ".repeat(level);
    const keyValuePairs = node.keys.map((k, i) => `${k}:${node.values[i]}`).join(", ");
    console.log(`${indent}[${keyValuePairs}]${node.isLeaf ? " (leaf)" : ""}`);

    if (!node.isLeaf) {
      for (const child of node.children) {
        this.printNode(child, level + 1);
      }
    }
  }

  /**
   * Returns all key-value pairs in sorted order
   */
  inOrderTraversal(): Array<{ key: K; value: V }> {
    const result: Array<{ key: K; value: V }> = [];
    this.inOrderNode(this.root, result);
    return result;
  }

  private inOrderNode(node: BTreeNode<K, V>, result: Array<{ key: K; value: V }>): void {
    let i = 0;

    for (i = 0; i < node.keys.length; i++) {
      // Process child before key (if not leaf)
      if (!node.isLeaf) {
        this.inOrderNode(node.children[i], result);
      }

      // Process current key
      result.push({ key: node.keys[i], value: node.values[i] });
    }

    // Process last child (if not leaf)
    if (!node.isLeaf) {
      this.inOrderNode(node.children[i], result);
    }
  }
}

// ============================================================================
// EXAMPLE: English Football Teams and Their Establishment Years
// ============================================================================

console.log("=== B-Tree Example: English Football Teams ===\n");

// Create a B-tree with minimum degree 3
// This means each node can have 2-5 keys (except root which can have 1-5)
const footballTeams = new BTree<string, number>(3);

// Insert English football teams with their establishment years
const teams = [
  { name: "Manchester United", year: 1878 },
  { name: "Arsenal", year: 1886 },
  { name: "Liverpool", year: 1892 },
  { name: "Chelsea", year: 1905 },
  { name: "Manchester City", year: 1880 },
  { name: "Tottenham Hotspur", year: 1882 },
  { name: "Everton", year: 1878 },
  { name: "Newcastle United", year: 1892 },
  { name: "Aston Villa", year: 1874 },
  { name: "West Ham United", year: 1895 },
  { name: "Leicester City", year: 1884 },
  { name: "Brighton", year: 1901 },
];

console.log("Inserting teams into B-tree...\n");
teams.forEach(team => {
  console.log(`  Inserting: ${team.name} (${team.year})`);
  footballTeams.insert(team.name, team.year);
});

console.log("\n--- B-Tree Structure ---");
footballTeams.print();

// Search for specific teams
console.log("\n--- Searching for Teams ---");
const searchQueries = ["Liverpool", "Arsenal", "Burnley", "Manchester City"];

searchQueries.forEach(teamName => {
  const year = footballTeams.search(teamName);
  if (year !== undefined) {
    console.log(`${teamName}: Founded in ${year}`);
  } else {
    console.log(`${teamName}: Not found in database`);
  }
});

// Display all teams in alphabetical order
console.log("\n--- All Teams (Alphabetically Sorted) ---");
const allTeams = footballTeams.inOrderTraversal();
allTeams.forEach(({ key, value }) => {
  console.log(`${key.padEnd(25)} - Founded ${value}`);
});

// Demonstrate B-tree benefits
console.log("\n--- Why B-Trees? ---");
console.log("1. Balanced: All leaf nodes are at the same depth");
console.log("2. Efficient: O(log n) search, insert, and delete operations");
console.log("3. Cache-friendly: Multiple keys per node reduce tree height");
console.log("4. Great for databases: Minimizes disk I/O by storing multiple keys per block");
console.log(`5. This tree with ${teams.length} teams has a very shallow height!`);

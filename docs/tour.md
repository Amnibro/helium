# A tour of Helium

Six programs, each short enough to read in a minute. Every one builds and runs with `hc run file.amni`.

## 1. Hello

```amni
import os;

fn main() {
	let a = args();
	let who = if a.len > 1 { a[1] } else { "world" };
	print("hello, ", who);
}
```

`args()` is the command line; index 0 is the program name. `if` is an expression, so it can sit on the right of `let`.

```
$ hc run hello.amni Anthony
hello, Anthony
```

## 2. Loops and numbers

```amni
fn main() {
	var sum = 0;
	for i in 10 { sum += i * i; }
	print("sum of squares below 10: ", sum);
}
```

`for i in 10` counts from 0 to 9. `var` is a variable you can change and `let` is one you cannot. The program prints `sum of squares below 10: 285`.

## 3. Structs

```amni
import math;

struct Point { x real, y real }

fn dist(a Point, b Point) real {
	let dx = a.x - b.x;
	let dy = a.y - b.y;
	return sqrt(dx * dx + dy * dy);
}

fn main() {
	let p = Point { x: 0.0, y: 0.0 };
	let q = Point { x: 3.0, y: 4.0 };
	print(dist(p, q));
}
```

`real` is a 64-bit float. This prints `5.0`.

## 4. Growable arrays

```amni
fn main() {
	var xs int[>..] = [5, 3, 9, 1];
	xs.push(7);
	sort(xs[..]);
	for x in xs { print(x); }
}
```

`int[>..]` is an array that can grow; `xs[..]` is a view of all of it. The array lives in the program's own memory, so there is no `malloc` and no `free`. The program prints 1, 3, 5, 7 and 9, one per line.

## 5. Words and counts

```amni
import os;
import dictionary;

fn main() {
	var counts = dictionary<const byte[:], int> {};
	let text = "the quick brown fox jumps over the lazy dog the end";
	for w in words(text) {
		update(counts, w, 0) { it += 1; }
	}
	var top = "";
	var best = 0;
	each(counts) { k, v => if v > best { best = v; top = k; } }
	print(top, " ", best);
}
```

`update(counts, w, 0) { it += 1; }` changes the entry for `w`, starting from 0 when it is new. `each` walks the dictionary. The program prints `the 3`.

## 6. Trees in a pool

```amni
struct Node { l Node&<u32>?, r Node&<u32>? }

recursive fn grow(pool Node[>..]&, depth int) Node& {
	if depth == 0 { return pool.push(Node { l: null, r: null }); }
	let l .= grow(pool, depth - 1);
	let r .= grow(pool, depth - 1);
	return pool.push(Node { l: l, r: r });
}

recursive fn count(n Node&) int {
	let l .= n.l;
	let r .= n.r;
	guard l else { return 1; }
	guard r else { return 1; }
	return 1 + count(l) + count(r);
}

fn main() {
	var pool Node[>..] = [];
	let root .= grow(pool, 4);
	print("nodes: ", count(root));
}
```

A `Node&<u32>?` is an optional reference to another `Node` in the same pool, stored as a 32-bit offset. `guard l else { return 1; }` leaves early when the reference is empty. The whole tree is freed when `pool` goes out of scope. This is the pattern the binary-trees benchmark uses. The program prints `nodes: 31`.

## Where next

- [HELIUM.md](../HELIUM.md) teaches the whole language in about 3.9k tokens.
- [bench/heavyweights](../bench/heavyweights/README.md) has eight larger programs next to the same programs in C, Rust, Zig and Go.
- The same programs are also written in plain English: `bench/heavyweights/helium/*.gold` builds each one with [Gold](https://github.com/Amnibro/gold).

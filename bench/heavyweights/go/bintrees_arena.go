package main
import (
	"fmt"
	"os"
	"strconv"
)
type Node struct{ l, r *Node }
type Arena struct {
	mem  []Node
	used int
}
func arenaNew(depth int) Arena { return Arena{mem: make([]Node, 1<<(depth+1))} }
func (a *Arena) build(d int) *Node {
	n := &a.mem[a.used]
	a.used++
	if d > 0 {
		n.l = a.build(d - 1)
		n.r = a.build(d - 1)
	}
	return n
}
func check(n *Node) int {
	if n.l == nil {
		return 1
	}
	return 1 + check(n.l) + check(n.r)
}
func treeCheck(d int) int {
	a := arenaNew(d)
	return check(a.build(d))
}
func main() {
	n := 10
	if len(os.Args) > 1 {
		n, _ = strconv.Atoi(os.Args[1])
	}
	mind := 4
	maxd := n
	if maxd < mind+2 {
		maxd = mind + 2
	}
	fmt.Printf("stretch tree of depth %d\t check: %d\n", maxd+1, treeCheck(maxd+1))
	la := arenaNew(maxd)
	long := la.build(maxd)
	for d := mind; d <= maxd; d += 2 {
		it := 1 << (maxd - d + mind)
		chk := 0
		for i := 0; i < it; i++ {
			chk += treeCheck(d)
		}
		fmt.Printf("%d\t trees of depth %d\t check: %d\n", it, d, chk)
	}
	fmt.Printf("long lived tree of depth %d\t check: %d\n", maxd, check(long))
}

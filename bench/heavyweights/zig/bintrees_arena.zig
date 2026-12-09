const std = @import("std");
fn out(comptime fmt: []const u8, args: anytype) void {
    var buf: [256]u8 = undefined;
    const s = std.fmt.bufPrint(&buf, fmt, args) catch unreachable;
    _ = std.os.linux.write(1, s.ptr, s.len);
}
fn arg(init: std.process.Init.Minimal, def: i64) i64 {
    const v = init.args.vector;
    if (v.len < 2) return def;
    return std.fmt.parseInt(i64, std.mem.span(v[1]), 10) catch def;
}
const Node = struct { l: ?*Node, r: ?*Node };
const al = std.heap.smp_allocator;
const Arena = struct { mem: []Node, used: usize };
fn arenaNew(depth: i64) Arena { return .{ .mem = al.alloc(Node, @as(usize, 1) << @intCast(depth + 1)) catch unreachable, .used = 0 }; }
fn make(a: *Arena, d: i64) *Node {
    const n = &a.mem[a.used];
    a.used += 1;
    if (d > 0) { n.* = .{ .l = make(a, d - 1), .r = make(a, d - 1) }; } else { n.* = .{ .l = null, .r = null }; }
    return n;
}
fn check(n: *Node) i64 { return if (n.l) |l| 1 + check(l) + check(n.r.?) else 1; }
fn treeCheck(d: i64) i64 { var a = arenaNew(d); const c = check(make(&a, d)); al.free(a.mem); return c; }
pub fn main(init: std.process.Init.Minimal) void {
    const n = arg(init, 10);
    const mind: i64 = 4; const maxd = @max(mind + 2, n);
    out("stretch tree of depth {d}\t check: {d}\n", .{ maxd + 1, treeCheck(maxd + 1) });
    var la = arenaNew(maxd);
    const lng = make(&la, maxd);
    var d = mind;
    while (d <= maxd) : (d += 2) {
        const it = @as(i64, 1) << @intCast(maxd - d + mind);
        var chk: i64 = 0; var i: i64 = 0;
        while (i < it) : (i += 1) { chk += treeCheck(d); }
        out("{d}\t trees of depth {d}\t check: {d}\n", .{ it, d, chk });
    }
    out("long lived tree of depth {d}\t check: {d}\n", .{ maxd, check(lng) });
    al.free(la.mem);
}

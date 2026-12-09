const std = @import("std");
fn out(comptime fmt: []const u8, args: anytype) void {
    var buf: [256]u8 = undefined;
    const s = std.fmt.bufPrint(&buf, fmt, args) catch unreachable;
    _ = std.os.linux.write(1, s.ptr, s.len);
}
fn arg(init: std.process.Init.Minimal, def: i32) i32 {
    const v = init.args.vector;
    if (v.len < 2) return def;
    return std.fmt.parseInt(i32, std.mem.span(v[1]), 10) catch def;
}
fn ack(m: i32, n: i32) i32 {
    if (m == 0) return n + 1;
    if (n == 0) return ack(m - 1, 1);
    return ack(m - 1, ack(m, n - 1));
}
pub fn main(init: std.process.Init.Minimal) void { out("{d}\n", .{ack(3, arg(init, 9))}); }

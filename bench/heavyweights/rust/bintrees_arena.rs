const NIL: u32 = u32::MAX;
fn make(a: &mut Vec<[u32; 2]>, d: i32) -> u32 {
    let i = a.len() as u32;
    a.push([NIL, NIL]);
    if d > 0 { let l = make(a, d - 1); let r = make(a, d - 1); a[i as usize] = [l, r]; }
    i
}
fn check(a: &[[u32; 2]], i: u32) -> i64 { let n = a[i as usize]; if n[0] == NIL { 1 } else { 1 + check(a, n[0]) + check(a, n[1]) } }
fn tree_check(d: i32) -> i64 { let mut a: Vec<[u32; 2]> = Vec::with_capacity(1usize << (d + 1)); let r = make(&mut a, d); check(&a, r) }
fn main() {
    let n: i32 = std::env::args().nth(1).map(|s| s.parse().unwrap()).unwrap_or(10);
    let mind = 4; let maxd = if n < mind + 2 { mind + 2 } else { n };
    println!("stretch tree of depth {}\t check: {}", maxd + 1, tree_check(maxd + 1));
    let mut la: Vec<[u32; 2]> = Vec::with_capacity(1usize << (maxd + 1));
    let long = make(&mut la, maxd);
    let mut d = mind;
    while d <= maxd {
        let it: i64 = 1 << (maxd - d + mind); let mut chk = 0;
        for _ in 0..it { chk += tree_check(d); }
        println!("{}\t trees of depth {}\t check: {}", it, d, chk);
        d += 2;
    }
    println!("long lived tree of depth {}\t check: {}", maxd, check(&la, long));
}

theorem Splat.stream_total_bounds (n l k : Int) (h : 0 ≤ n) : 0 ≤ Splat.stream_total n l k ∧ Splat.stream_total n l k ≤ n := by
  unfold Splat.stream_total; generalize n / 2 ^ (Int.toNat ((l - 1) - k)) = x; repeat' split
  all_goals omega
theorem Splat.stream_total_coarse (n l k : Int) (h : 1 ≤ n) : 1 ≤ Splat.stream_total n l k := by
  unfold Splat.stream_total; generalize n / 2 ^ (Int.toNat ((l - 1) - k)) = x; repeat' split
  all_goals omega
theorem Splat.stream_total_last (n l : Int) : Splat.stream_total n l (l - 1) = n := by
  unfold Splat.stream_total; split <;> omega

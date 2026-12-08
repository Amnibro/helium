theorem Meshopt.unzig_even (n : Int) : Meshopt.unzig (2 * n) = n := by
  unfold Meshopt.unzig; split <;> omega
theorem Meshopt.unzig_odd (n : Int) : Meshopt.unzig (2 * n + 1) = -1 - n := by
  unfold Meshopt.unzig; split <;> omega
theorem Meshopt.unzig_safe (v : Int) (h : -9223372036854775808 ≤ v ∧ v ≤ 9223372036854775807) : Meshopt.unzig_fits v := by
  unfold Meshopt.unzig_fits
  repeat' (first | apply And.intro | intro _ | trivial)
  all_goals omega
theorem Meshopt.s8_range (v : Int) : -128 ≤ Meshopt.s8 v ∧ Meshopt.s8 v ≤ 127 := by
  unfold Meshopt.s8; simp only []; split <;> omega
theorem Meshopt.s8_low_bits (v : Int) : (Meshopt.s8 v - v) % 256 = 0 := by
  unfold Meshopt.s8; simp only []; split <;> omega
theorem Meshopt.s8_keeps (v : Int) (h : -128 ≤ v ∧ v ≤ 127) : Meshopt.s8 v = v := by
  unfold Meshopt.s8; simp only []; split <;> omega
theorem Meshopt.s8_safe (v : Int) : Meshopt.s8_fits v := by
  unfold Meshopt.s8_fits; simp only []
  repeat' (first | apply And.intro | intro _ | trivial)
  all_goals omega
theorem Meshopt.s16_range (v : Int) : -32768 ≤ Meshopt.s16 v ∧ Meshopt.s16 v ≤ 32767 := by
  unfold Meshopt.s16; simp only []; split <;> omega
theorem Meshopt.s16_low_bits (v : Int) : (Meshopt.s16 v - v) % 65536 = 0 := by
  unfold Meshopt.s16; simp only []; split <;> omega
theorem Meshopt.s16_keeps (v : Int) (h : -32768 ≤ v ∧ v ≤ 32767) : Meshopt.s16 v = v := by
  unfold Meshopt.s16; simp only []; split <;> omega
theorem Meshopt.s16_safe (v : Int) : Meshopt.s16_fits v := by
  unfold Meshopt.s16_fits; simp only []
  repeat' (first | apply And.intro | intro _ | trivial)
  all_goals omega

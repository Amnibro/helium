# Linear inference

Import `infer.linear` to run a dense layer on the CPU. The weights use one signed byte per coefficient plus one floating-point scale per output row. Inputs, biases, scales and scores use `f32`. The caller supplies the buffers.

| Call | Result |
| --- | --- |
| `linear::quantize(weights, packed, scales)` | Converts a row-major matrix to signed bytes. Each row uses its largest absolute weight divided by 127 as its scale. A zero row has scale zero. |
| `linear::affine_i8(x, packed, scales, bias, logits)` | Takes a dot product with each row, multiplies by its scale and adds the row bias. |
| `linear::softmax(logits)` | Subtracts the largest logit before taking exponentials. Replaces logits with probabilities and returns the first winning index or −1 for empty input. |

Use finite inputs. Give each input feature one column and each class one row. Both matrix buffers hold rows × columns elements. The scales, bias and logits buffers each hold one element per row. Both matrix calls return false before writing on a shape mismatch or empty matrix.

The [materials example](../../../examples/materials/) learns a three-class model and runs it on generated images. The [numeric test](../../test/infer/linear_test.gold) covers signed weights, a zero row, invalid dimensions, large logits and ties.

```sh
HC_LIB=hc/lib build/hcn run hc/test/infer/linear_test.amni
```

# Classify a texture

Run a complete CPU example with [Gold source](materials.gold), [generated Helium](materials.amni), [procedural graphics](../../hc/lib/texgen/) and [signed 8-bit inference](../../hc/lib/infer/). All training images come from the three material presets in this repository.

## Run from the Helium root

After [building hc](../../README.md#build-and-run), run the following commands. Export writes height and normal maps in the current directory and replaces files of the same names.

```sh
HC_LIB=hc/lib build/hcn build examples/materials/materials.amni -o build/materials
mkdir -p build/tiles
cd build/tiles
../materials --export
../materials --predict rock.png
```

| | Brick | Rock | Planks |
| --- | --- | --- | --- |
| Height | ![Brick height](output/brick.png) | ![Rock height](output/rock.png) | ![Plank height](output/planks.png) |
| Normals | ![Brick normals](output/brick-normal.png) | ![Rock normals](output/rock-normal.png) | ![Plank normals](output/planks-normal.png) |

The last command prints `rock`. Give `--predict` a 128 × 128 height PNG. It reads the red channel and always chooses one of these three labels. The normal maps show the direction of the surface for lighting.

## How the model works

1. Generate seven heights per class using seeds 1 through 7. Measure the mean absolute change between adjacent pixels horizontally and vertically, plus the standard deviation of height. Wrap neighbors across each edge.
2. Average the feature vectors for each class. For a class center **m** and input **x**, the score is **2m · x − m · m**. The largest score selects the closest center before quantization.
3. Pack the three weight rows into signed bytes, keep a scale per row and add the bias after each dot product. Softmax turns the scores into relative weights. The largest score determines the label.
4. Generate seven more tiles per class with seeds 101 through 107. The example checks all 21 labels and exits with an error on a miss. The exported images use seed 101.

The test measures new seeds from the same generators. It does not measure recognition on photographs. Run without arguments to check the model without writing images.

## Rebuild with Gold

The Gold file uses an exact Helium block. With [Gold](https://github.com/Amnibro/gold) on your path, run `GOLD_HELIUM="$PWD" gold build examples/materials/materials.gold` from the Helium root. This step needs no model call.

# Git Dusk

Turn 52 weeks of Git history into a pixel skyline. Each foreground tower is a week, oldest on the left. Zero commits leave a gap. Active weeks get a five-pixel base plus up to 71 pixels in proportion to the busiest week in that repo. The distant buildings and water are scenery.

## Run

Build with [Blood](https://blood-lang.org/) 0.0.19 and put this directory on your PATH.

```sh
blood build --release -o dusk
export PATH="$PWD:$PATH"
git dusk
git dusk --ppm > skyline.ppm
git dusk --counts
```

Run inside any Git repository with Bash and a truecolor terminal at least 104 columns wide. The default view samples the 416 × 136 pixel image into 104 × 34 terminal cells. PPM is a lossless image you can convert with `magick skyline.ppm skyline.png`. Counts are a single CSV row.

The wrapper streams committer timestamps from `git log --format=%ct HEAD`, including merges. It uses only reachable history available locally. Shallow clones can omit older weeks. The window ends at the current Unix second (exclusive). Set `DUSK_END=1797811200` for the 52 seven-day periods ending at midnight UTC on December 21, 2026. For a fixed revision, pipe `git log --format=%ct REV` to `dusk 1797811200 --ppm`. No network access is needed.

## Verification and performance

Run `blood check && blood lint && blood test` and build as above. Run `python3 verify.py` to check the histogram against an independent implementation, exercise malformed input, and compare every ANSI color with the corresponding image pixel for all three palettes. Try `git dusk --ansi lagoon` or `git dusk --ppm ember > sunset.ppm`.

[Local results](examples/benchmark.txt) are medians of 31 fresh processes per case on Linux x86-64, Intel i9-9900K. Run `python3 verify.py --bench` to reproduce with deterministic synthetic input. Times include process startup, piped input and output capture. They exclude Git traversal and terminal display. This is a standalone renderer with no upstream compatibility suite or speed comparison.

"""Check the released CLI against an independent histogram and RGB decoder."""
import random
import re
import statistics
import subprocess
import sys
import time

END = 1797811200
WEEK = 604800
START = END - 52 * WEEK
HEADER = b"P6\n416 136\n255\n"


def run(data, *args):
    return subprocess.check_output(["./dusk", str(END), *args], input=data)


def check(stamps):
    data = "\n".join(map(str, stamps)).encode()
    counts = [0] * 52
    for stamp in stamps:
        if START <= stamp < END:
            counts[(stamp - START) // WEEK] += 1
    assert list(map(int, run(data, "--counts").split(b","))) == counts
    for theme in ([], ["lagoon"], ["ember"]):
        image = run(data, "--ppm", *theme)
        assert image.startswith(HEADER) and len(image) == len(HEADER) + 416 * 136 * 3
        rgb = image[len(HEADER):]
        for mode, width in (("--ansi", 104), ("--wide", 208)):
            lines = run(data, mode, *theme).decode().splitlines()
            assert width * 136 == len(lines) * 2 * 416
            step = 416 // width
            for row, line in enumerate(lines):
                colors = re.findall(r"\x1b\[(?:38|48);2;(\d+);(\d+);(\d+)m", line)
                assert len(colors) == 2 * width and line.count("▀") == width
                for i, color in enumerate(colors):
                    x = (i // 2 + 1) * step - 1
                    y = (2 * row + i % 2 + 1) * step - 1
                    pos = (416 * y + x) * 3
                    assert bytes(map(int, color)) == rgb[pos:pos + 3]
    return data


rng = random.Random(52)
check([])
check([START - 1, START, END - 1, END, END - WEEK, END - WEEK - 1])
assert subprocess.run(["./dusk", str(END)], input=b"oops", capture_output=True).returncode == 1
for n in (1000, 10000, 100000):
    data = check([rng.randrange(START - WEEK, END + WEEK) for _ in range(n)])
    if "--bench" in sys.argv:
        for mode in ("--ansi", "--wide", "--ppm"):
            samples = []
            for _ in range(31):
                start = time.perf_counter_ns()
                run(data, mode)
                samples.append(time.perf_counter_ns() - start)
            print(n, mode, "median ms", statistics.median(samples) / 1e6)
print("Histogram, invalid input and terminal/image parity passed")

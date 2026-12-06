# Sandboxes for parallel look agents, one owner per file, and the merge back into main.
#   python scripts/bridge_merge.py <name> init           copy src/videos/<name> -> src/videos/<name>_<box> + src/sandboxes/<name>_<box>/index.tsx
#   python scripts/bridge_merge.py <name> [cam,world,..]  back main up (backup/<name>_<time>/), copy ONLY each box's owned files
#                                                         into main, refuse files a box changed but does not own, run tsc,
#                                                         then re-sync every sandbox from main for the next round
#   python scripts/bridge_merge.py <name> sync            re-sync every sandbox from main
import filecmp, os, shutil, subprocess, sys, time

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OWN = {
    "cam": ["story.ts"],
    "world": ["world.ts", "lights.ts", "shade.ts", "grade.ts", "paint.ts", "build.ts"],
    "char": ["toon.ts", "cast.ts", "cardshade.ts", "Sheet.tsx"],
    "post": ["ink.ts", "lensblur.ts", "Bridge.tsx"],
}
ENTRY = """import React from 'react';
import {{Composition, registerRoot}} from 'remotion';
import {{BridgeShort, BRIDGE_FRAMES}} from '../../videos/{box}/Bridge';
import {{BenchSheet, SHEET_W, SHEET_H}} from '../../videos/{box}/Sheet';

const Root: React.FC = () => (
	<>
		<Composition id="BenchShort" component={{BridgeShort}} durationInFrames={{BRIDGE_FRAMES}} fps={{30}} width={{1080}} height={{1920}} />
		<Composition id="BenchSheet" component={{BenchSheet}} durationInFrames={{1}} fps={{30}} width={{SHEET_W}} height={{SHEET_H}} />
	</>
);
registerRoot(Root);
"""


def sync(name, main):
    for box in OWN:
        dst = os.path.join(ROOT, f"src/videos/{name}_{box}")
        if os.path.exists(dst): shutil.rmtree(dst)
        shutil.copytree(main, dst)
        ed = os.path.join(ROOT, f"src/sandboxes/{name}_{box}")
        os.makedirs(ed, exist_ok=True)
        open(os.path.join(ed, "index.tsx"), "w", newline="\n").write(ENTRY.format(box=f"{name}_{box}"))
        print(f"  sandbox {name}_{box} <- main")


def tsc(name):
    r = subprocess.run("npx tsc --noEmit", cwd=ROOT, shell=True, capture_output=True, text=True)
    errs = [l for l in r.stdout.splitlines() if f"videos/{name}" in l or f"sandboxes/{name}" in l]
    print("tsc:", "clean" if not errs else "\n".join(errs))
    return not errs


def merge(name, main, boxes):
    bak = os.path.join(ROOT, "backup", time.strftime(f"{name}_%Y%m%d_%H%M%S"))
    shutil.copytree(main, bak)
    print("backup ->", bak)
    for box in boxes:
        src = os.path.join(ROOT, f"src/videos/{name}_{box}")
        for f in sorted(os.listdir(src)):  # ownership guard: a box may only change its own files
            # compared with the pre-merge backup: main itself already holds earlier boxes' files by now
            if f not in OWN[box] and os.path.isfile(os.path.join(bak, f)) and not filecmp.cmp(os.path.join(src, f), os.path.join(bak, f), shallow=False):
                print(f"  {box}: REFUSED {f} (changed but owned by another box)")
        for f in OWN[box]:
            a, b = os.path.join(src, f), os.path.join(main, f)
            if not os.path.exists(a): print(f"  {box}: {f} not in sandbox (skipped)"); continue
            if os.path.exists(b) and filecmp.cmp(a, b, shallow=False): print(f"  {box}: {f} unchanged"); continue
            shutil.copy2(a, b)
            print(f"  {box}: {f} -> main")
    if not tsc(name):
        shutil.rmtree(main); shutil.copytree(bak, main)
        sys.exit("tsc failed after merge: main restored from backup")
    sync(name, main)


if __name__ == "__main__":
    name = sys.argv[1]
    main = os.path.join(ROOT, f"src/videos/{name}")
    arg = sys.argv[2] if len(sys.argv) > 2 else ",".join(OWN)
    if arg in ("init", "sync"): sync(name, main)
    else: merge(name, main, arg.split(","))

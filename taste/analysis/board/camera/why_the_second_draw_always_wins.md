# Camera, measured between the frames: Why the Second Draw Always Wins.mp4

1682 frames at 30 a second, 12 shots. A shot lasts 5.2 s in the middle (shortest 0.3, longest 7.8). The picture is moving on 79 % of all frames. Joins: 4 hard cuts, 7 soft (dissolve / fade).

Speed = % of the frame height the picture shifts per frame. Shape = the speed over the shot, start to end. W / H = frame widths / heights the lens travels. Trust = the share of tracked points that agree (low = busy acting or blur).

| # | seconds | frames | joins in by | the camera | typical speed | peak (where) | starts / ends at | shape | trust |
|---|---|---|---|---|---|---|---|---|---|
| 1 | 0.0-0.7 | 0-19 | start | drift | 0.12 | 0.2 (0 %) | 0.19 / 0.03 | `█▇▇▆▅▅▄▄▃▃▂▁` | 1.00 |
| 2 | 0.7-8.5 | 20-254 | cut | right 0.52 W, up 0.19 H, WHIP / FLIGHT | 1.10 | 8.4 (6 %) | 0.70 / 0.10 | `█▅▅▇▁█▆▅ ▂▃▁` | 0.82 |
| 3 | 8.5-13.7 | 255-410 | soft 8 f | pull back x2.42 (0.57 %/f), up 0.32 H, roll -9 deg | 0.16 | 2.9 (23 %) | 0.05 / 0.04 | ` ▂█▆▁  ▁▁▁▁ ` | 0.92 |
| 4 | 13.7-21.1 | 411-632 | soft 10 f | pull back x1.88 (0.28 %/f), right 0.68 W, down 0.27 H, roll -7 deg, WHIP / FLIGHT | 0.50 | 24.4 (8 %) | 0.06 / 0.64 | `▄█▇▂▂▁▁▁▁▃▂▁` | 0.71 |
| 5 | 21.1-25.7 | 633-771 | soft 13 f | pull back x1.67 (0.37 %/f), right 0.72 W, down 0.07 H, roll -35 deg | 0.63 | 2.8 (54 %) | 0.58 / 0.02 | `▄▃▄▄▅▆██▆▂▁ ` | 0.73 |
| 6 | 25.7-31.2 | 772-935 | soft 10 f | push in x1.12 (0.07 %/f), down 0.15 H, roll -16 deg | 0.50 | 2.3 (21 %) | 0.07 / 0.06 | `▁▄█▄▃▃▂▂▃▃▃▁` | 0.83 |
| 7 | 31.2-36.8 | 936-1103 | soft 8 f | push in x1.74 (0.33 %/f), down 0.23 H | 0.11 | 1.8 (75 %) | 0.03 / 0.04 | `  ▁▁▁▁▁▂▇█▁ ` | 0.97 |
| 8 | 36.8-40.5 | 1104-1213 | soft 10 f | pull back x1.65 (0.46 %/f), up 0.14 H, roll +5 deg, WHIP / FLIGHT | 0.84 | 5.9 (16 %) | 0.07 / 3.30 | ` ▇█▁ ▃▇▇▂▁ ▅` | 0.80 |
| 9 | 40.5-40.7 | 1214-1221 | cut | pull back x1.41 (4.79 %/f), right 0.12 W, up 0.08 H, roll -25 deg, WHIP / FLIGHT | 5.16 | 6.7 (0 %) | 6.68 / 3.79 | `██▇▇▇▇▆▆▆▅▅▅` | 0.63 |
| 10 | 40.7-44.6 | 1222-1337 | cut | push in x49.04 (3.44 %/f), left 0.65 W, up 0.07 H, roll +21 deg, WHIP / FLIGHT | 1.11 | 8.0 (88 %) | 1.67 / 4.61 | `▁   ▁▃▂▁▁▂█▆` | 0.82 |
| 11 | 44.6-51.1 | 1338-1532 | cut | pull back x1.60 (0.24 %/f), right 0.12 W, down 0.20 H, roll +8 deg, WHIP / FLIGHT | 0.22 | 4.1 (40 %) | 2.18 / 0.02 | `▃█▆ █▄▁▃ ▃  ` | 0.83 |
| 12 | 51.1-56.1 | 1533-1681 | soft 12 f | pull back x1.80 (0.39 %/f), right 0.38 W, up 0.28 H, WHIP / FLIGHT | 0.12 | 16.2 (61 %) | 0.79 / 0.05 | `▂▃▁ ▃▂ █    ` | 0.92 |

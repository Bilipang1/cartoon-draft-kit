# usage: python scripts/jack_board.py [frames]  (expects out/churchill/f_<frame>.jpg; writes out/churchill/animation_sheet.jpg)
import sys, textwrap
from PIL import Image, ImageDraw, ImageFont
BOARD = [
 (42,"0.0","A British officer fought all of World War II","Boot-level track, cranes up and pulls back"),(84,"2.3","with a sword,","Snap zoom onto the hilt"),(98,"2.9","a bow,","Low arc around him"),(118,"3.4","and bagpipes,","Tilt up the pipes with a roll"),(146,"4.2","and lived.","Punch push, stops dead on the blast"),
 (176,"5.5","You see, in 1940,","Drops from the sky, slides over the Channel"),(270,"7.0","Captain Jack Churchill was leading a patrol in France,","Tight on him, pulls back through the fence"),(378,"9.7","but German soldiers started advancing on his position in the dark.","Worm's-eye boots, cranes up the man"),
 (445,"13.2","He was outnumbered and surrounded by rifles.","Mine: top-down orbit"),(492,"15.5","Therefore, he faced an impossible choice.","Lens leans the way his eyes go"),(578,"17.7","Fight modern guns with medieval weapons","Muzzle macro, glide to hilt, pull out"),(600,"19.6","or fall back like everyone else,","He runs past the lens, camera swings after"),
 (672,"21.3","but he refused to fall back.","Ground-level hero, roll and punch"),(758,"23.1","Therefore, he stood up in the dark, drew his longbow,","Pedestal rise, arcs to profile"),(828,"25.6","knowing he would give away his entire position,","Crane pull-back over the shoulder"),(860,"28.0","and shot the lead soldier","Rides behind the arrow"),
 (890,"29.0","dead with an arrow.","Tilts with the fall, whip-pan out"),(940,"30.3","A year later, he charged ashore in Norway","Whip lands, banking flight north"),(992,"32.1","playing his bagpipes,","Ramp slams, dollies back ahead of him"),(1044,"33.5","making the Germans were stunned.","Over sandbags, snap zoom"),(1085,"35.2","But he rushed their post with his broadsword","Mine: tracking run, props whip past"),
 (1150,"37.4","and took prisoners at sword-point.","Arc, focus racks to prisoners"),(1248,"39.2","Two years after that, he fought on in Yugoslavia.","Longest flight, dives on the Adriatic"),(1276,"42.0","Grenades knocked him out","Mine: rack focus, grenade to Jack"),(1312,"43.2","and left him captured.","Mine: dizzy spinning roll"),(1365,"44.3","But he escaped from prison","Rises with him out of the hole"),
 (1405,"46.0","and walked over 90 miles","Mine: low flight through the Alps"),(1426,"47.4","to reach the Americans.","Snap zoom on his face next"),(1530,"48.7","Therefore, even though the war ended in 1945,","Side track, long crane up and away"),(1600,"51.6","he still said any officer who goes into battle","Arc across them, rack to the officer"),(1672,"53.9","without his sword is improperly dressed.","Tilts to the click, back up to the smirk"),
]
if sys.argv[-1] == "frames":
    print(",".join(str(b[0]) for b in BOARD))
    sys.exit()
COLS, W, H, T, G, M = 8, 300, 533, 136, 10, 14
rows = (len(BOARD) + COLS - 1) // COLS
im = Image.new("RGB", (M * 2 + COLS * W + (COLS - 1) * G, M * 2 + rows * (H + T + G)), "#1e1c22")
d = ImageDraw.Draw(im)
bold, reg, cam = ImageFont.truetype("georgiab.ttf", 19), ImageFont.truetype("georgiai.ttf", 17), ImageFont.truetype("arialbd.ttf", 15)
for i, (f, t, say, move) in enumerate(BOARD):
    x, y = M + (i % COLS) * (W + G), M + (i // COLS) * (H + T + G)
    im.paste(Image.open(f"out/churchill/f_{f}.jpg").resize((W, H), Image.LANCZOS), (x, y))
    d.rectangle((x, y + H, x + W - 1, y + H + T - 2), fill="#f5efe0")
    d.text((x + 8, y + H + 5), f"{i + 1}   {t} s", font=bold, fill="#c9352e")
    yy = y + H + 28
    for line in textwrap.wrap(f'"{say}"', 31)[:3]: d.text((x + 8, yy), line, font=reg, fill="#241726"); yy += 20
    for line in textwrap.wrap(move, 36)[:2]: d.text((x + 8, yy + 2), line, font=cam, fill="#2d5fa8"); yy += 17
im.save("out/churchill/animation_sheet.jpg", quality=90)

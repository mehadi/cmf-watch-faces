cut = lambda x0, y0, x1, y1, c: [(x0 + c, y0), (x1 - c, y0), (x1, y0 + c), (x1, y1 - c), (x1 - c, y1), (x0 + c, y1), (x0, y1 - c), (x0, y0 + c)]
steel = Mat('steel', (.60, .61, .64), 1, .17); dark = Mat('dark', (.01, .01, .012), 0, .6)
face = brushed('face', (.030, .060, .150), .30); face.printed()
PORT = [(128, 118, 37), (233, 88, 47), (338, 118, 37)]; MAIN = (cut(48, 168, 418, 326, 26), 5); LOW = (cut(126, 342, 340, 398, 15), 4)
plate('face', (circ(233, 233, 236), 0), [(circ(*p), 0) for p in PORT] + [MAIN, LOW], 0, .14, .022, face)
for p, r in [(circ(*p), 0) for p in PORT] + [MAIN, LOW]: trim('t', p, r, .026, .004, steel)
trim('rim', circ(233, 233, 231), 0, .075, 0, steel)
for x, y in [(84, 86), (382, 86), (90, 370), (376, 370)]: screw(x, y, .085, steel, dark)
bk = backplate(); q = quad('back', -.17, bk); glass()
soft((-3.5, 5, 6), (0, 0, 0), 4, 2.4, 420, (1, .97, .92)); soft((7, 1.5, 2.8), (0, 0, 0), .8, 5, 170, (.8, .9, 1)); soft((0, -6, 5), (0, 0, 0), 5, 1, 110, (1, .93, .85))
shoot('day')
for o in C.objects:
    if o.type == 'LIGHT': o.data.energy *= .16
BG.inputs[1].default_value = .25
q.data.materials.clear(); q.data.materials.append(backplate('back_el.png', 1.0).m); shoot('night')

// Draws every bitmap of the "Reactor HUD" face. Run: swift make_assets.swift
import AppKit

let out = URL(fileURLWithPath: CommandLine.arguments.count > 1 ? CommandLine.arguments[1] : "assets")
try! FileManager.default.createDirectory(at: out, withIntermediateDirectories: true)

func rgb(_ hex: Int, _ a: CGFloat = 1) -> CGColor {
    CGColor(srgbRed: CGFloat((hex >> 16) & 255) / 255, green: CGFloat((hex >> 8) & 255) / 255,
            blue: CGFloat(hex & 255) / 255, alpha: a)
}
let cyan = 0x5FE3FF, ice = 0xD9FAFF, gold = 0xF2C062, deepGold = 0xB9822F, red = 0xE5383B, crimson = 0x8E1118, white = 0xF4F7FA

// All drawing uses a top-left origin, like the editor.
func render(_ w: Int, _ h: Int, _ draw: (CGContext) -> Void) -> CGImage {
    let c = CGContext(data: nil, width: w, height: h, bitsPerComponent: 8, bytesPerRow: 0,
                      space: CGColorSpace(name: CGColorSpace.sRGB)!,
                      bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue)!
    c.translateBy(x: 0, y: CGFloat(h)); c.scaleBy(x: 1, y: -1)
    draw(c)
    return c.makeImage()!
}
func save(_ img: CGImage, _ name: String) {
    let url = out.appendingPathComponent(name)
    try! FileManager.default.createDirectory(at: url.deletingLastPathComponent(), withIntermediateDirectories: true)
    try! NSBitmapImageRep(cgImage: img).representation(using: .png, properties: [:])!.write(to: url)
}

// Clock angle: 0 = 12 o'clock, clockwise.
let mid = CGPoint(x: 233, y: 233)
func polar(_ r: CGFloat, _ deg: CGFloat, _ o: CGPoint = mid) -> CGPoint {
    let a = deg * .pi / 180
    return CGPoint(x: o.x + r * sin(a), y: o.y - r * cos(a))
}
func arc(_ c: CGContext, _ r: CGFloat, _ from: CGFloat, _ to: CGFloat, _ width: CGFloat, _ color: CGColor, _ o: CGPoint = mid) {
    let p = CGMutablePath()
    var d = from
    p.move(to: polar(r, d, o))
    while d < to { d = min(d + 1, to); p.addLine(to: polar(r, d, o)) }
    c.addPath(p); c.setStrokeColor(color); c.setLineWidth(width); c.setLineCap(.butt); c.strokePath()
}
func line(_ c: CGContext, _ pts: [CGPoint], _ width: CGFloat, _ color: CGColor) {
    c.addLines(between: pts); c.setStrokeColor(color); c.setLineWidth(width)
    c.setLineCap(.round); c.setLineJoin(.round); c.strokePath()
}
func glow(_ c: CGContext, _ color: Int, _ blur: CGFloat, _ body: () -> Void) {
    c.saveGState(); c.setShadow(offset: .zero, blur: blur, color: rgb(color, 0.9)); body(); c.restoreGState()
}

// Own chamfered HUD numerals, on a 4 x 7 grid.
let glyphs: [[[(CGFloat, CGFloat)]]] = [
    [[(1,0),(3,0),(4,1),(4,6),(3,7),(1,7),(0,6),(0,1),(1,0)]],
    [[(0.8,1.2),(2.2,0),(2.2,7)]],
    [[(0,1),(1,0),(3,0),(4,1),(4,2.6),(0,5.8),(0,7),(4,7)]],
    [[(0,0),(3,0),(4,1),(4,2.5),(3,3.5),(1.2,3.5)], [(3,3.5),(4,4.5),(4,6),(3,7),(0,7)]],
    [[(3,7),(3,0),(0,4.6),(0,5),(4,5)]],
    [[(4,0),(0,0),(0,3),(3,3),(4,4),(4,6),(3,7),(0,7)]],
    [[(3.6,0),(1.4,0),(0,1.6),(0,6),(1,7),(3,7),(4,6),(4,4.3),(3,3.3),(0,3.3)]],
    [[(0,0),(4,0),(4,1),(1.4,7)]],
    [[(1,0),(3,0),(4,1),(4,2.5),(3,3.5),(1,3.5),(0,2.5),(0,1),(1,0)], [(1,3.5),(0,4.5),(0,6),(1,7),(3,7),(4,6),(4,4.5),(3,3.5)]],
    [[(0.4,7),(2.6,7),(4,5.4),(4,1),(3,0),(1,0),(0,1),(0,2.7),(1,3.7),(4,3.7)]],
]
func digit(_ n: Int, _ w: Int, _ h: Int, stroke: CGFloat, top: Int, bottom: Int, glowColor: Int?, inset: CGFloat) -> CGImage {
    render(w, h) { c in
        let p = CGMutablePath()
        for poly in glyphs[n] {
            for (i, pt) in poly.enumerated() {
                let q = CGPoint(x: inset + pt.0 / 4 * (CGFloat(w) - 2 * inset), y: inset + pt.1 / 7 * (CGFloat(h) - 2 * inset))
                i == 0 ? p.move(to: q) : p.addLine(to: q)
            }
        }
        let shape = p.copy(strokingWithWidth: stroke, lineCap: .square, lineJoin: .miter, miterLimit: 3)
        if let g = glowColor {
            c.saveGState(); c.setShadow(offset: .zero, blur: stroke * 0.8, color: rgb(g, 0.45)); c.addPath(shape); c.setFillColor(rgb(top)); c.fillPath(); c.restoreGState()
        }
        c.addPath(shape); c.clip()
        let grad = CGGradient(colorsSpace: nil, colors: [rgb(top), rgb(top), rgb(bottom), rgb(top)] as CFArray, locations: [0, 0.48, 0.52, 1])!
        c.drawLinearGradient(grad, start: .zero, end: CGPoint(x: 0, y: CGFloat(h)), options: [])
    }
}
func digitSet(_ name: String, _ w: Int, _ h: Int, _ stroke: CGFloat, _ top: Int, _ bottom: Int, _ g: Int?, _ inset: CGFloat) {
    for n in 0...9 { save(digit(n, w, h, stroke: stroke, top: top, bottom: bottom, glowColor: g, inset: inset), "\(name)/\(n).png") }
}

func text(_ c: CGContext, _ s: String, _ center: CGPoint, _ size: CGFloat, _ color: CGColor, _ kern: CGFloat = 2) {
    let font = NSFont(name: "DINCondensed-Bold", size: size)!
    let str = NSAttributedString(string: s, attributes: [.font: font, .foregroundColor: NSColor(cgColor: color)!, .kern: kern])
    let l = CTLineCreateWithAttributedString(str)
    let width = CGFloat(CTLineGetTypographicBounds(l, nil, nil, nil)) - kern
    c.saveGState()
    c.textMatrix = CGAffineTransform(scaleX: 1, y: -1)
    c.textPosition = CGPoint(x: center.x - width / 2, y: center.y + font.capHeight / 2)
    CTLineDraw(l, c)
    c.restoreGState()
}

// ---- background
func ellipse(_ r: CGFloat, _ o: CGPoint = mid) -> CGRect { CGRect(x: o.x - r, y: o.y - r, width: 2 * r, height: 2 * r) }
func gradient(_ colors: [CGColor], _ stops: [CGFloat]) -> CGGradient {
    CGGradient(colorsSpace: CGColorSpace(name: CGColorSpace.sRGB)!, colors: colors as CFArray, locations: stops)!
}
func mix(_ a: Int, _ b: Int, _ t: CGFloat) -> Int {
    func ch(_ s: Int) -> Int { Int(CGFloat((a >> s) & 255) * (1 - t) + CGFloat((b >> s) & 255) * t) << s }
    return ch(16) | ch(8) | ch(0)
}
// Fill a chamfered shape with a vertical gradient and a thin edge.
func plate(_ c: CGContext, _ path: CGPath, _ top: CGColor, _ bottom: CGColor, _ edge: CGColor) {
    let box = path.boundingBox
    c.saveGState(); c.addPath(path); c.clip()
    c.drawLinearGradient(gradient([top, bottom], [0, 1]), start: CGPoint(x: box.minX, y: box.minY), end: CGPoint(x: box.minX, y: box.maxY), options: [])
    c.restoreGState()
    c.addPath(path); c.setStrokeColor(edge); c.setLineWidth(1); c.strokePath()
}
func sector(_ outer: CGFloat, _ inner: CGFloat, _ from: CGFloat, _ to: CGFloat) -> CGPath {
    let p = CGMutablePath()
    p.move(to: polar(outer, from))
    var d = from
    while d < to { d = min(d + 1, to); p.addLine(to: polar(outer, d)) }
    d = to - 3
    p.addLine(to: polar(inner, d))
    while d > from + 3 { d = max(d - 1, from + 3); p.addLine(to: polar(inner, d)) }
    p.closeSubpath()
    return p
}

let background = render(466, 466) { c in
    c.setFillColor(rgb(0)); c.fill(CGRect(x: 0, y: 0, width: 466, height: 466))
    // midnight dial with a brushed sunburst
    c.drawRadialGradient(gradient([rgb(0x14202B), rgb(0x0A0F16), rgb(0x030406)], [0, 0.6, 1]), startCenter: mid, startRadius: 0, endCenter: mid, endRadius: 214, options: [])
    var seed: UInt64 = 7
    func rnd() -> CGFloat { seed = seed &* 6364136223846793005 &+ 1; return CGFloat(seed >> 40) / CGFloat(1 << 24) }
    for i in 0..<720 {
        let d = CGFloat(i) / 2
        let sheen = pow(abs(cos((d - 40) * .pi / 180)), 6)
        line(c, [polar(6, d), polar(198, d)], 0.8, rgb(0xAFC6D8, 0.006 + rnd() * 0.022 + sheen * 0.03))
    }
    c.drawRadialGradient(gradient([rgb(0, 0.55), rgb(0, 0)], [0, 1]), startCenter: mid, startRadius: 0, endCenter: mid, endRadius: 150, options: [])

    // gunmetal bezel: two light sources, then a hairline lip on each side
    for i in 0..<360 {
        let d = CGFloat(i)
        let light = pow(abs(cos((d + 35) * .pi / 180)), 3)
        arc(c, 224.5, d, d + 1.3, 17, rgb(mix(0x0E1013, 0x4A515B, light)))
    }
    c.setStrokeColor(rgb(0x8B94A0, 0.55)); c.setLineWidth(1); c.strokeEllipse(in: ellipse(216))
    c.setStrokeColor(rgb(0, 0.9)); c.setLineWidth(2); c.strokeEllipse(in: ellipse(214.5))
    for i in 0..<60 {
        let d = CGFloat(i) * 6, major = i % 5 == 0
        line(c, [polar(major ? 220 : 225, d), polar(229, d)], major ? 2.5 : 1, rgb(major ? gold : 0xC9D1DA, major ? 1 : 0.4))
    }

    // lacquered crimson armour, top and bottom
    for base: CGFloat in [0, 180] {
        let shape = sector(214, 198, base - 29, base + 29)
        plate(c, shape, rgb(base == 0 ? 0xC01F2A : 0x4E070C), rgb(base == 0 ? 0x4E070C : 0xC01F2A), rgb(0xFF6B70, 0.55))
        arc(c, 210.5, base - 24, base + 24, 1, rgb(0xFFB3B0, 0.45))
        arc(c, 194, base - 20, base + 20, 1.5, rgb(gold, 0.85))
    }
    // recessed tracks under the live rings
    for (from, to) in [(CGFloat(215), CGFloat(325)), (35, 145)] {
        arc(c, 209, from - 1, to + 1, 13, rgb(0x000000, 0.75))
        arc(c, 209, from, to, 9, rgb(0x1A2129))
        arc(c, 202, from, to, 0.8, rgb(0x8B94A0, 0.35))
    }
    for s in 0..<4 { arc(c, 188, CGFloat(s) * 90 + 52, CGFloat(s) * 90 + 128, 0.8, rgb(gold, 0.22)) }

    // reactor core in a machined housing
    let core = CGPoint(x: 233, y: 76)
    c.drawRadialGradient(gradient([rgb(cyan, 0.30), rgb(cyan, 0)], [0, 1]), startCenter: core, startRadius: 10, endCenter: core, endRadius: 46, options: [])
    for i in 0..<360 {
        let light = pow(abs(cos((CGFloat(i) + 45) * .pi / 180)), 4)
        arc(c, 27, CGFloat(i), CGFloat(i) + 1.6, 6, rgb(mix(0x2A3038, 0xD7DEE6, light)), core)
    }
    c.setFillColor(rgb(0x02070A)); c.fillEllipse(in: ellipse(23.5, core))
    arc(c, 21.5, 0, 360, 1, rgb(gold, 0.9), core)
    glow(c, cyan, 9) {
        for s in 0..<10 { arc(c, 15, CGFloat(s) * 36 + 3, CGFloat(s) * 36 + 29, 7, rgb(0x7FE9FF), core) }
        arc(c, 8.5, 0, 360, 1.2, rgb(ice), core)
    }
    c.drawRadialGradient(gradient([rgb(0xFFFFFF), rgb(0x8FEAFF), rgb(0x1C7F9E)], [0, 0.55, 1]), startCenter: core, startRadius: 0, endCenter: core, endRadius: 6.5, options: [])

    // fine brackets around the time, and the colon
    for side: CGFloat in [-1, 1] {
        let p = { (dx: CGFloat, y: CGFloat) in CGPoint(x: 233 + side * dx, y: y) }
        line(c, [p(152, 166), p(172, 166), p(182, 178), p(182, 264), p(172, 276), p(152, 276)], 1, rgb(0xC9D1DA, 0.45))
        line(c, [p(182, 200), p(182, 242)], 3, rgb(gold))
        line(c, [p(189, 208), p(189, 234)], 1.5, rgb(0xC01F2A))
        c.saveGState(); c.addRect(CGRect(x: side < 0 ? 93 : 251, y: 150, width: 122, height: 1.2)); c.clip()
        c.drawLinearGradient(gradient([rgb(gold, 0.9), rgb(gold, 0)], [0, 1]), start: p(18, 0), end: p(140, 0), options: [])
        c.restoreGState()
    }
    glow(c, gold, 6) {
        c.setFillColor(rgb(gold))
        for y: CGFloat in [200, 236] { c.addLines(between: [CGPoint(x: 233, y: y - 6), CGPoint(x: 238, y: y), CGPoint(x: 233, y: y + 6), CGPoint(x: 228, y: y)]); c.fillPath() }
    }

    // three smoked-glass readout panels
    for (x0, x1, label, accent) in [(CGFloat(98), CGFloat(172), "BPM", 0xFF5A62), (178, 288, "STEPS", gold), (294, 368, "POWER", cyan)] {
        let p = CGMutablePath()
        p.addLines(between: [CGPoint(x: x0 + 9, y: 300), CGPoint(x: x1 - 9, y: 300), CGPoint(x: x1, y: 309), CGPoint(x: x1, y: 357), CGPoint(x: x1 - 9, y: 366), CGPoint(x: x0 + 9, y: 366), CGPoint(x: x0, y: 357), CGPoint(x: x0, y: 309)])
        p.closeSubpath()
        plate(c, p, rgb(0xC9D9EA, 0.13), rgb(0xC9D9EA, 0.025), rgb(0xC9D1DA, 0.22))
        let cx = (x0 + x1) / 2
        glow(c, accent, 5) { line(c, [CGPoint(x: cx - 13, y: 300), CGPoint(x: cx + 13, y: 300)], 2, rgb(accent)) }
        text(c, label, CGPoint(x: cx, y: 355), 14, rgb(accent, 0.95), 2.5)
    }
    for (i, x) in [CGFloat(217), 233, 249].enumerated() {
        c.setFillColor(rgb(i == 1 ? cyan : gold, i == 1 ? 1 : 0.55)); c.fillEllipse(in: ellipse(i == 1 ? 3 : 2, CGPoint(x: x, y: 387)))
    }
}
save(background, "background.png")

// ---- digits
digitSet("time", 60, 100, 7.5, 0xFFFFFF, 0xB4C6D6, cyan, 9)
digitSet("date", 18, 28, 3, white, 0xC3CDD8, nil, 3)
digitSet("bpm", 18, 28, 3, white, 0xC3CDD8, nil, 3)
digitSet("steps", 18, 28, 3, white, 0xC3CDD8, nil, 3)
digitSet("power", 18, 28, 3, white, 0xC3CDD8, nil, 3)
digitSet("aod", 60, 100, 4, 0x9FB8C2, 0x6F8C99, nil, 9)

for (i, day) in ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"].enumerated() {
    save(render(64, 28) { c in text(c, day, CGPoint(x: 32, y: 14), 30, rgb(gold), 3) }, "weekday/\(i).png")
}

// ---- seconds marker, pointing at 12; rotates about the image centre
let seconds = render(24, 466) { c in
    glow(c, gold, 6) {
        c.addLines(between: [CGPoint(x: 12, y: 3), CGPoint(x: 17, y: 16), CGPoint(x: 12, y: 36), CGPoint(x: 7, y: 16)])
        c.setFillColor(rgb(0xFFE2A6)); c.fillPath()
    }
    c.setFillColor(rgb(0xC01F2A)); c.fillEllipse(in: CGRect(x: 9.5, y: 13, width: 5, height: 5))
}
save(seconds, "seconds.png")

let aodBg = render(466, 466) { c in   // transparent: the AOD screen is already black
    arc(c, 20, 0, 360, 1.5, rgb(cyan, 0.5), CGPoint(x: 233, y: 76))
    c.setFillColor(rgb(deepGold))
    for y: CGFloat in [197, 233] { c.fill(CGRect(x: 230, y: y, width: 6, height: 6)) }
}
save(aodBg, "aod_background.png")

// ---- ring art: a full 428 px ring; the watch clips it to the live sector
for (name, from, to, dark, light) in [("ring_power", CGFloat(215), CGFloat(325), 0x0E6E8C, 0xC8F6FF), ("ring_steps", 35, 145, 0x8A5A1C, 0xFFE7B0)] {
    save(render(428, 428) { c in
        let o = CGPoint(x: 214, y: 214)
        for i in 0..<360 {
            let d = CGFloat(i), t = max(0, min(1, (d - from) / (to - from)))
            arc(c, 209.5, d, d + 1.3, 9, rgb(mix(dark, light, t)), o)
        }
        arc(c, 212.5, 0, 360, 1, rgb(0xFFFFFF, 0.35), o)
    }, "\(name).png")
}

// ---- preview with sample values, for checking the layout
func load(_ n: String) -> CGImage { NSImage(contentsOf: out.appendingPathComponent(n))!.cgImage(forProposedRect: nil, context: nil, hints: nil)! }
func put(_ c: CGContext, _ img: CGImage, _ x: Int, _ y: Int) {
    c.saveGState(); c.translateBy(x: CGFloat(x), y: CGFloat(y + img.height)); c.scaleBy(x: 1, y: -1)
    c.draw(img, in: CGRect(x: 0, y: 0, width: img.width, height: img.height)); c.restoreGState()
}
func number(_ c: CGContext, _ set: String, _ value: String, _ x: Int, _ y: Int, _ step: Int) {
    for (i, ch) in value.enumerated() { put(c, load("\(set)/\(ch).png"), x + i * step, y) }
}
save(render(466, 466) { c in
    c.addEllipse(in: CGRect(x: 0, y: 0, width: 466, height: 466)); c.clip()
    put(c, background, 0, 0)
    for (ring, from, to) in [("ring_power", CGFloat(215), CGFloat(303)), ("ring_steps", 35, 108)] {
        c.saveGState(); c.move(to: mid); var d = from; while d <= to { c.addLine(to: polar(240, d)); d += 1 }; c.closePath(); c.clip()
        put(c, load("\(ring).png"), 19, 19); c.restoreGState()
    }
    put(c, load("weekday/4.png"), 162, 118); number(c, "date", "24", 254, 118, 18)
    number(c, "time", "10", 99, 171, 60); number(c, "time", "24", 247, 171, 60)
    number(c, "bpm", "072", 108, 314, 18); number(c, "steps", "08456", 188, 314, 18); number(c, "power", "080", 304, 314, 18)
    put(c, seconds, 221, 0)
}, "preview.png")


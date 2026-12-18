import AppKit

let output = URL(fileURLWithPath: CommandLine.arguments[1], isDirectory: false)
func color(_ r: CGFloat, _ g: CGFloat, _ b: CGFloat) -> NSColor {
  NSColor(srgbRed: r / 255, green: g / 255, blue: b / 255, alpha: 1)
}
func render(_ size: Int) throws -> Data {
  let bitmap = NSBitmapImageRep(
    bitmapDataPlanes: nil, pixelsWide: size, pixelsHigh: size, bitsPerSample: 8, samplesPerPixel: 4,
    hasAlpha: true, isPlanar: false, colorSpaceName: .deviceRGB, bytesPerRow: 0, bitsPerPixel: 0)!
  NSGraphicsContext.saveGraphicsState()
  let context = NSGraphicsContext(bitmapImageRep: bitmap)!
  NSGraphicsContext.current = context
  let scale = CGFloat(size) / 1024
  context.cgContext.scaleBy(x: scale, y: scale)
  let tile = NSBezierPath(
    roundedRect: NSRect(x: 92, y: 92, width: 840, height: 840), xRadius: 196, yRadius: 196)
  NSGradient(starting: color(32, 89, 223), ending: color(101, 176, 255))!.draw(in: tile, angle: 90)
  let page = NSBezierPath(
    roundedRect: NSRect(x: 247, y: 273, width: 530, height: 433), xRadius: 74, yRadius: 74)
  NSColor.white.setFill()
  page.fill()
  for x in [365, 659] {
    NSBezierPath(
      roundedRect: NSRect(x: x - 33, y: 643, width: 66, height: 138), xRadius: 33, yRadius: 33
    ).fill()
  }
  page.addClip()
  color(255, 181, 61).setFill()
  NSBezierPath(ovalIn: NSRect(x: 428, y: 348, width: 274, height: 274)).fill()
  let sky = NSBezierPath()
  sky.move(to: NSPoint(x: 225, y: 390))
  sky.curve(
    to: NSPoint(x: 790, y: 438), controlPoint1: NSPoint(x: 432, y: 625),
    controlPoint2: NSPoint(x: 606, y: 292))
  sky.line(to: NSPoint(x: 790, y: 260))
  sky.line(to: NSPoint(x: 225, y: 260))
  sky.close()
  color(168, 215, 255).setFill()
  sky.fill()
  let front = NSBezierPath()
  front.move(to: NSPoint(x: 248, y: 272))
  front.curve(
    to: NSPoint(x: 790, y: 520), controlPoint1: NSPoint(x: 406, y: 293),
    controlPoint2: NSPoint(x: 585, y: 314))
  front.line(to: NSPoint(x: 790, y: 259))
  front.close()
  color(229, 244, 255).setFill()
  front.fill()
  NSGraphicsContext.restoreGraphicsState()
  return bitmap.representation(using: .png, properties: [:])!
}

// ICNS stores PNG representations as big-endian length-prefixed chunks.
func chunk(_ type: String, _ payload: Data) -> Data {
  var size = UInt32(payload.count + 8).bigEndian
  return Data(type.utf8) + Data(bytes: &size, count: 4) + payload
}
var icons = Data()
for (key, pixels) in [
  ("icp4", 16), ("icp5", 32), ("icp6", 64), ("ic07", 128), ("ic08", 256), ("ic09", 512),
  ("ic10", 1024), ("ic11", 32), ("ic12", 64), ("ic13", 256), ("ic14", 512),
] {
  icons.append(chunk(key, try render(pixels)))
}
try chunk("icns", icons).write(to: output)

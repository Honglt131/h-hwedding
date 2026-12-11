// Keeps the couple inside the gallery's 3:4 frames.
//
// Usage (repo root, macOS — uses Apple's Vision framework): npm run gallery:focus
//
// The gallery crops every photo to 3:4 with `object-fit: cover`, which keeps the middle of a
// landscape shot and can cut off people standing to one side. For every photo whose sides get
// cropped, this finds the people (one mask per person, so backs and side views count too) and
// writes a horizontal `object-position` that centres the frame on them to
// src/components/home/gallery-focus.json. Photos that are not cropped sideways, or have no
// people, are left out and stay centred. Run it again after adding photos.
import CoreVideo
import Foundation
import ImageIO
import Vision

let frameAspect = 3.0 / 4.0 // width / height, as in Gallery.module.css
let root = URL(fileURLWithPath: FileManager.default.currentDirectoryPath)
let photoDir = root.appendingPathComponent("public/assets/images/portfolio")
let outFile = root.appendingPathComponent("src/components/home/gallery-focus.json")

/// Horizontal extent of all people in the photo, in pixels, or nil if there are none.
func peopleSpan(_ url: URL) throws -> (minX: Int, maxX: Int)? {
    let handler = VNImageRequestHandler(url: url)
    let request = VNGeneratePersonInstanceMaskRequest()
    try handler.perform([request])
    guard let observation = request.results?.first, !observation.allInstances.isEmpty else { return nil }
    let mask = try observation.generateScaledMaskForImage(forInstances: observation.allInstances, from: handler)

    CVPixelBufferLockBaseAddress(mask, .readOnly)
    defer { CVPixelBufferUnlockBaseAddress(mask, .readOnly) }
    let width = CVPixelBufferGetWidth(mask), height = CVPixelBufferGetHeight(mask)
    let rowBytes = CVPixelBufferGetBytesPerRow(mask)
    let format = CVPixelBufferGetPixelFormatType(mask)
    guard let base = CVPixelBufferGetBaseAddress(mask) else { return nil }

    var minX = Int.max, maxX = Int.min
    for y in stride(from: 0, to: height, by: 2) {
        let row = base.advanced(by: y * rowBytes)
        for x in stride(from: 0, to: width, by: 2) {
            let value: Float
            switch format {
            case kCVPixelFormatType_OneComponent32Float: value = row.load(fromByteOffset: x * 4, as: Float.self)
            case kCVPixelFormatType_OneComponent8: value = Float(row.load(fromByteOffset: x, as: UInt8.self)) / 255
            default: fatalError("unexpected mask pixel format \(format)")
            }
            if value > 0.5 {
                minX = min(minX, x)
                maxX = max(maxX, x)
            }
        }
    }
    return minX <= maxX ? (minX, maxX) : nil
}

let files = try FileManager.default.contentsOfDirectory(atPath: photoDir.path)
    .filter { ["jpg", "jpeg", "png", "webp", "avif"].contains(($0 as NSString).pathExtension.lowercased()) }
    .sorted { $0.localizedStandardCompare($1) == .orderedAscending }

var focus: [String: String] = [:]
for file in files {
    let url = photoDir.appendingPathComponent(file)
    guard let source = CGImageSourceCreateWithURL(url as CFURL, nil),
          let props = CGImageSourceCopyPropertiesAtIndex(source, 0, nil) as? [CFString: Any],
          let width = props[kCGImagePropertyPixelWidth] as? Int,
          let height = props[kCGImagePropertyPixelHeight] as? Int
    else { print("skip \(file): unreadable"); continue }

    // Share of the photo's width the 3:4 frame shows; 1 means the sides are not cropped.
    let visible = min(1, frameAspect * Double(height) / Double(width))
    guard visible < 0.98 else { continue }
    guard let span = try peopleSpan(url) else { print("\(file): no people, stays centred"); continue }

    // Slide the frame so its centre sits on the people's centre, within the photo's edges.
    let centre = Double(span.minX + span.maxX) / 2
    let position = (centre - visible * Double(width) / 2) / ((1 - visible) * Double(width))
    let percent = Int((min(max(position, 0), 1) * 100).rounded())
    print("\(file): people x\(span.minX)-\(span.maxX) of \(width) -> \(percent)%")
    if percent != 50 { focus[file] = "\(percent)% 50%" }
}

let encoder = JSONEncoder()
encoder.outputFormatting = [.prettyPrinted, .sortedKeys]
try (encoder.encode(focus) + Data("\n".utf8)).write(to: outFile)
print("wrote \(outFile.path) (\(focus.count) photos re-centred)")

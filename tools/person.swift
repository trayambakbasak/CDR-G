// Finds the person in a photo with Apple's Vision framework (macOS). Used by portraits.ts.
//   person face in.png            prints centre x, centre y and face height as fractions of the photo
//   person mask in.png out.png    writes their outline
import Foundation; import Vision; import CoreImage
let a = CommandLine.arguments; let ci = CIImage(contentsOf: URL(fileURLWithPath: a[2]))!; let h = VNImageRequestHandler(ciImage: ci)
if a[1] == "face" {
  let r = VNDetectFaceRectanglesRequest(); try h.perform([r])
  guard let f = r.results?.max(by: { $0.boundingBox.height < $1.boundingBox.height }) else { print("no face"); exit(1) }
  let b = f.boundingBox; print(b.midX, 1 - b.midY, b.height); exit(0)
}
let r = VNGeneratePersonSegmentationRequest(); r.qualityLevel = .accurate; r.outputPixelFormat = kCVPixelFormatType_OneComponent8; try h.perform([r])
guard let o = r.results?.first else { print("no person"); exit(1) }
var m = CIImage(cvPixelBuffer: o.pixelBuffer); m = m.transformed(by: CGAffineTransform(scaleX: ci.extent.width / m.extent.width, y: ci.extent.height / m.extent.height))
try CIContext().writePNGRepresentation(of: m.cropped(to: ci.extent), to: URL(fileURLWithPath: a[3]), format: .RGBA8, colorSpace: CGColorSpace(name: CGColorSpace.sRGB)!)

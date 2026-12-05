import AVFoundation

final class Scanner {
    func start() {
        let device = AVCaptureDevice.default(for: .video)
        _ = device
    }
}

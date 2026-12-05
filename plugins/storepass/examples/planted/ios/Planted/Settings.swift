import Foundation

struct Settings {
    static func lastSeen() -> Date? {
        UserDefaults.standard.object(forKey: "lastSeen") as? Date
    }

    static func cacheAge(of url: URL) -> Date? {
        let attributes = try? FileManager.default.attributesOfItem(atPath: url.path)
        return attributes?[.modificationDate] as? Date
    }
}

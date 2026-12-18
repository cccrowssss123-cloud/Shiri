import Foundation

/// Only JSON written by the planner lives here. Backups never enter the repository.
final class Store {
  let directory: URL
  var file: URL { directory.appendingPathComponent("planner.json") }
  var backups: URL { directory.appendingPathComponent("Backups", isDirectory: true) }
  private var lastRead: Data?
  private var ready = false

  init(directory: URL) { self.directory = directory }

  func load() throws -> String {
    try FileManager.default.createDirectory(at: backups, withIntermediateDirectories: true)
    do {
      lastRead = try Data(contentsOf: file)
    } catch CocoaError.fileReadNoSuchFile { lastRead = nil }
    ready = true
    guard let bytes = lastRead else { return "" }
    guard let text = String(data: bytes, encoding: .utf8), !text.isEmpty else {
      throw StoreError.invalid
    }
    return text
  }

  func write(_ text: String, restoring: Bool = false) throws {
    guard ready else { throw StoreError.invalid }
    let next = Data(text.utf8)
    guard let obj = try JSONSerialization.jsonObject(with: next) as? [String: Any],
      obj["version"] as? Int == 1, obj["tasks"] is [Any], obj["settings"] is [String: Any]
    else { throw StoreError.invalid }
    var current: Data?
    do {
      current = try Data(contentsOf: file)
    } catch CocoaError.fileReadNoSuchFile { current = nil }
    guard current == lastRead else { throw StoreError.changed }
    if current == next { return }
    if let previous = current {
      let day = Calendar.current.component(.weekday, from: Date())
      let daily = backups.appendingPathComponent("day-\(day).json")
      let date = try? daily.resourceValues(forKeys: [.contentModificationDateKey])
        .contentModificationDate
      if !Calendar.current.isDateInToday(date ?? .distantPast) {
        try previous.write(to: daily, options: .atomic)
      }
      let name = restoring ? "before-import.json" : "previous.json"
      try previous.write(to: backups.appendingPathComponent(name), options: .atomic)
    }
    try next.write(to: file, options: .atomic)
    lastRead = next
  }

  enum StoreError: LocalizedError {
    case invalid, changed
    var errorDescription: String? {
      switch self {
      case .invalid: return "数据格式异常，原文件已保留。"
      case .changed: return "磁盘上的计划已被更改。请先导出本窗口的内容，再重新打开应用。"
      }
    }
  }
}

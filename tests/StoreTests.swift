import Foundation

@main
struct StoreTests {
  static func main() throws {
    let directory = FileManager.default.temporaryDirectory.appendingPathComponent(UUID().uuidString)
    defer { try? FileManager.default.removeItem(at: directory) }
    let store = Store(directory: directory)
    let first = #"{"version":1,"settings":{},"tasks":[{"memo":"hello"}]}"#
    let second = #"{"version":1,"settings":{},"tasks":[]}"#
    let initial = try store.load()
    precondition(initial.isEmpty)
    try store.write(first)
    try store.write(second)
    let reopened = Store(directory: directory)
    let saved = try reopened.load()
    precondition(saved == second)
    let previous = try String(
      contentsOf: store.backups.appendingPathComponent("previous.json"), encoding: .utf8)
    precondition(previous == first)
    try reopened.write(previous, restoring: true)
    let before = try String(
      contentsOf: store.backups.appendingPathComponent("before-import.json"), encoding: .utf8)
    precondition(before == second)
    do {
      try store.write(first)
      fatalError("concurrent writer should not overwrite data")
    } catch Store.StoreError.changed {}
    do {
      try reopened.write("{}")
      fatalError("malformed backup should fail")
    } catch Store.StoreError.invalid {}
    let check = try reopened.load()
    precondition(check == first)
    print("Store tests passed")
  }
}

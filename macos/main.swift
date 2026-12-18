import AppKit
import UniformTypeIdentifiers
import UserNotifications
import WebKit

final class Planner: NSObject, NSApplicationDelegate, WKScriptMessageHandlerWithReply,
  WKNavigationDelegate, UNUserNotificationCenterDelegate
{
  private var window: NSWindow!
  private var web: WKWebView!
  private let store = Store(
    directory: FileManager.default.urls(for: .applicationSupportDirectory, in: .userDomainMask)[0]
      .appendingPathComponent("Shiri", isDirectory: true))
  private let center = UNUserNotificationCenter.current()
  private var generation = 0
  private var loaded = false
  private var proposals = [String]()
  private var page: URL { Bundle.main.resourceURL!.appendingPathComponent("web/index.html") }

  func applicationDidFinishLaunching(_ notification: Notification) {
    installMenu()
    center.delegate = self
    let config = WKWebViewConfiguration()
    config.websiteDataStore = .nonPersistent()
    config.userContentController.addScriptMessageHandler(self, contentWorld: .page, name: "shiri")
    web = WKWebView(frame: .zero, configuration: config)
    web.navigationDelegate = self
    let screen = NSScreen.main?.visibleFrame.size ?? NSSize(width: 1280, height: 800)
    let size = NSSize(width: min(1380, screen.width - 42), height: min(858, screen.height - 60))
    window = NSWindow(
      contentRect: NSRect(origin: .zero, size: size),
      styleMask: [.titled, .closable, .miniaturizable, .resizable], backing: .buffered, defer: false
    )
    window.title = "拾日"
    window.minSize = NSSize(width: 760, height: 560)
    window.isReleasedWhenClosed = false
    window.contentView = web
    window.center()
    window.setFrameAutosaveName("ShiriWindow")
    web.loadFileURL(page, allowingReadAccessTo: page.deletingLastPathComponent())
    show()
  }

  private func show() {
    window.makeKeyAndOrderFront(nil)
    NSApp.activate(ignoringOtherApps: true)
  }
  func applicationShouldHandleReopen(_ sender: NSApplication, hasVisibleWindows flag: Bool) -> Bool
  {
    show()
    return true
  }
  func applicationDidBecomeActive(_ notification: Notification) {
    web?.evaluateJavaScript("window.shiriWake?.()")
  }
  // A .shiri file only opens an editable preview. No URL or code in it is run.
  func application(_ application: NSApplication, open urls: [URL]) {
    for url in urls where url.isFileURL && url.pathExtension.lowercased() == "shiri" {
      if let size = try? url.resourceValues(forKeys: [.fileSizeKey]).fileSize, size <= 65536,
        let text = try? String(contentsOf: url, encoding: .utf8)
      {
        proposals.append(text)
      }
    }
    previewFiles()
  }
  private func previewFiles() {
    guard loaded, !proposals.isEmpty else { return }
    show()
    let text = proposals.joined(separator: "\n")
    proposals.removeAll()
    web.callAsyncJavaScript(
      "return window.shiriPlan(text)", arguments: ["text": text], in: nil, in: .page
    ) { result in
      if (try? result.get() as? Bool) != true {
        let alert = NSAlert()
        alert.messageText = "请先完成当前编辑，再重新打开排期文件。"
        alert.runModal()
      }
    }
  }
  func webView(
    _ webView: WKWebView, decidePolicyFor action: WKNavigationAction,
    decisionHandler: @escaping (WKNavigationActionPolicy) -> Void
  ) {
    decisionHandler(
      action.request.url?.standardizedFileURL == page.standardizedFileURL
        && action.targetFrame?.isMainFrame == true ? .allow : .cancel)
  }
  func webViewWebContentProcessDidTerminate(_ webView: WKWebView) {
    loaded = false
    webView.loadFileURL(page, allowingReadAccessTo: page.deletingLastPathComponent())
  }
  private func installMenu() {
    let main = NSMenu()
    func menu(_ name: String) -> NSMenu {
      let item = NSMenuItem()
      let submenu = NSMenu(title: name)
      main.addItem(item)
      item.submenu = submenu
      return submenu
    }
    let app = menu("拾日")
    app.addItem(
      withTitle: "关于拾日", action: #selector(NSApplication.orderFrontStandardAboutPanel(_:)),
      keyEquivalent: "")
    app.addItem(withTitle: "设置与备份…", action: #selector(preferences), keyEquivalent: ",").target =
      self
    app.addItem(.separator())
    app.addItem(withTitle: "隐藏拾日", action: #selector(NSApplication.hide(_:)), keyEquivalent: "h")
    app.addItem(
      withTitle: "退出拾日", action: #selector(NSApplication.terminate(_:)), keyEquivalent: "q")
    let file = menu("计划")
    file.addItem(withTitle: "新建任务", action: #selector(createTask), keyEquivalent: "n").target = self
    file.addItem(withTitle: "回到今天", action: #selector(goToday), keyEquivalent: "t").target = self
    file.addItem(.separator())
    file.addItem(
      withTitle: "关闭窗口", action: #selector(NSWindow.performClose(_:)), keyEquivalent: "w")
    let edit = menu("编辑")
    for (name, action, key) in [
      ("撤销", "undo:", "z"), ("重做", "redo:", "Z"), ("剪切", "cut:", "x"), ("复制", "copy:", "c"),
      ("粘贴", "paste:", "v"), ("全选", "selectAll:", "a"),
    ] {
      edit.addItem(withTitle: name, action: NSSelectorFromString(action), keyEquivalent: key)
    }
    let win = menu("窗口")
    win.addItem(
      withTitle: "最小化", action: #selector(NSWindow.performMiniaturize(_:)), keyEquivalent: "m")
    win.addItem(withTitle: "缩放", action: #selector(NSWindow.performZoom(_:)), keyEquivalent: "")
    NSApp.windowsMenu = win
    NSApp.mainMenu = main
  }
  @objc private func preferences() {
    show()
    web.evaluateJavaScript("window.shiriAction?.('settings')")
  }
  @objc private func createTask() {
    show()
    web.evaluateJavaScript("window.shiriAction?.('new:task')")
  }
  @objc private func goToday() {
    show()
    web.evaluateJavaScript("window.shiriAction?.('today')")
  }

  func userContentController(
    _ userContentController: WKUserContentController, didReceive message: WKScriptMessage,
    replyHandler reply: @escaping (Any?, String?) -> Void
  ) {
    guard message.frameInfo.isMainFrame,
      message.frameInfo.request.url?.standardizedFileURL == page.standardizedFileURL,
      let data = message.body as? [String: Any], let op = data["op"] as? String
    else {
      reply(nil, "无法识别请求来源")
      return
    }
    do {
      switch op {
      case "ready":
        loaded = true
        reply(true, nil)
        previewFiles()
      case "load": reply(try store.load(), nil)
      case "save":
        guard let value = data["text"] as? String else { throw Store.StoreError.invalid }
        try store.write(value, restoring: data["restore"] as? Bool == true)
        reply(true, nil)
      case "folder":
        NSWorkspace.shared.open(store.directory)
        reply(true, nil)
      case "export":
        let panel = NSSavePanel()
        panel.allowedContentTypes = [.json]
        panel.nameFieldStringValue =
          "拾日备份-" + Date().formatted(.iso8601.year().month().day()) + ".json"
        panel.beginSheetModal(for: window) { status in
          guard status == .OK, let file = panel.url, let text = data["text"] as? String else {
            reply(false, nil)
            return
          }
          do {
            try text.write(to: file, atomically: true, encoding: .utf8)
            reply(true, nil)
          } catch { reply(nil, error.localizedDescription) }
        }
      case "import":
        let panel = NSOpenPanel()
        panel.allowedContentTypes = [.json]
        panel.allowsMultipleSelection = false
        panel.beginSheetModal(for: window) { status in
          guard status == .OK, let file = panel.url else {
            reply("", nil)
            return
          }
          do { reply(try String(contentsOf: file, encoding: .utf8), nil) } catch {
            reply(nil, error.localizedDescription)
          }
        }
      case "permission":
        center.requestAuthorization(options: [.alert, .sound]) { granted, error in
          DispatchQueue.main.async { reply(granted, error?.localizedDescription) }
        }
      case "alarms":
        schedule(
          data["items"] as? [[String: String]] ?? [], enabled: data["enabled"] as? Bool == true,
          reply: reply)
      default: reply(nil, "不支持的操作")
      }
    } catch { reply(nil, error.localizedDescription) }
  }

  // Replace only this app's requests. Ignore callbacks from superseded edits.
  private func schedule(
    _ items: [[String: String]], enabled: Bool, reply: @escaping (Any?, String?) -> Void
  ) {
    generation += 1
    let stamp = generation
    if !enabled {
      center.removeAllPendingNotificationRequests()
      reply("off", nil)
      return
    }
    center.getNotificationSettings { [weak self] settings in
      DispatchQueue.main.async {
        guard let self, stamp == self.generation else {
          reply("stale", nil)
          return
        }
        guard [.authorized, .provisional].contains(settings.authorizationStatus) else {
          reply("denied", nil)
          return
        }
        let pending = items.prefix(60)
        let wanted = Set(pending.compactMap { $0["id"] })
        self.center.getPendingNotificationRequests { old in
          DispatchQueue.main.async {
            guard stamp == self.generation else {
              reply("stale", nil)
              return
            }
            let removed = old.map { $0.identifier }.filter { !wanted.contains($0) }
            if !removed.isEmpty {
              self.center.removePendingNotificationRequests(withIdentifiers: removed)
            }
            let group = DispatchGroup()
            var failure: String?
            for item in pending {
              guard let id = item["id"], let at = item["at"], let title = item["title"],
                let body = item["body"]
              else { continue }
              let fields = at.split(whereSeparator: { "-T:".contains($0) }).compactMap { Int($0) }
              guard fields.count == 5 else { continue }
              let parts = DateComponents(
                calendar: Calendar(identifier: .gregorian), year: fields[0], month: fields[1],
                day: fields[2], hour: fields[3], minute: fields[4])
              let content = UNMutableNotificationContent()
              content.title = title
              content.body = body
              content.sound = .default
              let trigger = UNCalendarNotificationTrigger(dateMatching: parts, repeats: false)
              group.enter()
              self.center.add(
                UNNotificationRequest(identifier: id, content: content, trigger: trigger)
              ) { error in
                DispatchQueue.main.async {
                  if let error { failure = error.localizedDescription }
                  group.leave()
                }
              }
            }
            group.notify(queue: .main) { reply(failure == nil ? "ok" : nil, failure) }
          }
        }
      }
    }
  }
  func userNotificationCenter(
    _ center: UNUserNotificationCenter, willPresent notification: UNNotification,
    withCompletionHandler completion: @escaping (UNNotificationPresentationOptions) -> Void
  ) {
    completion([.banner, .sound])
  }
  func userNotificationCenter(
    _ center: UNUserNotificationCenter, didReceive response: UNNotificationResponse,
    withCompletionHandler completion: @escaping () -> Void
  ) {
    DispatchQueue.main.async {
      self.show()
      if let id = Int(
        response.notification.request.identifier.split(separator: ".").dropFirst().first ?? "")
      {
        self.web.evaluateJavaScript("window.shiriAction?.('open:\(id)')")
      }
      completion()
    }
  }
}
let app = NSApplication.shared
let planner = Planner()
app.setActivationPolicy(.regular)
app.delegate = planner
app.run()

// The iPhone app: one full-screen web view that plays the game from files inside the app. Nothing comes from the network.
import UIKit
import WebKit

@main
final class AppDelegate: UIResponder, UIApplicationDelegate {
    func application(_ application: UIApplication, didFinishLaunchingWithOptions launchOptions: [UIApplication.LaunchOptionsKey: Any]?) -> Bool {
        application.isIdleTimerDisabled = true // the screen stays on during a game
        return true
    }
}

final class SceneDelegate: UIResponder, UIWindowSceneDelegate {
    var window: UIWindow?

    func scene(_ scene: UIScene, willConnectTo session: UISceneSession, options connectionOptions: UIScene.ConnectionOptions) {
        guard let scene = scene as? UIWindowScene else { return }
        let window = UIWindow(windowScene: scene)
        window.rootViewController = GameViewController()
        window.makeKeyAndVisible()
        self.window = window
    }
}

final class GameViewController: UIViewController, WKNavigationDelegate, WKScriptMessageHandler {
    // Saved progress belongs to this address. Changing it would wipe every player's coins and outfits
    static let scheme = "riverblade"
    static let home = URL(string: "riverblade://game/index.html")!

    private let haptics = Haptics()
    private var web: WKWebView!

    override var prefersStatusBarHidden: Bool { true }
    override var prefersHomeIndicatorAutoHidden: Bool { true }
    // A swipe from the edge belongs to the game first
    override var preferredScreenEdgesDeferringSystemGestures: UIRectEdge { .all }

    override func loadView() {
        let config = WKWebViewConfiguration()
        config.setURLSchemeHandler(GameFiles(), forURLScheme: Self.scheme)
        config.userContentController.add(self, name: "riverblade")
        config.allowsInlineMediaPlayback = true
        config.mediaTypesRequiringUserActionForPlayback = []

        web = WKWebView(frame: .zero, configuration: config)
        web.navigationDelegate = self
        web.isOpaque = false
        web.backgroundColor = UIColor(named: "Launch")
        web.scrollView.backgroundColor = web.backgroundColor
        web.scrollView.contentInsetAdjustmentBehavior = .never
        web.scrollView.isScrollEnabled = false
        web.allowsLinkPreview = false
        #if DEBUG
        web.isInspectable = true // Safari on the Mac: Develop menu
        #endif
        view = web
    }

    override func viewDidLoad() {
        super.viewDidLoad()
        web.load(URLRequest(url: Self.home))
    }

    // buzz() in pwa.js sends { buzz: 30 } or { buzz: [on, off, on, ...] }, in milliseconds
    func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage) {
        guard let body = message.body as? [String: Any] else { return }
        if let one = body["buzz"] as? Double { haptics.play([one]) }
        if let many = body["buzz"] as? [Double] { haptics.play(many) }
    }

    func webView(_ webView: WKWebView, decidePolicyFor navigationAction: WKNavigationAction) async -> WKNavigationActionPolicy {
        let scheme = navigationAction.request.url?.scheme
        return scheme == Self.scheme || scheme == "about" ? .allow : .cancel
    }

    // iOS may drop the page when memory is short: start again instead of leaving an empty screen
    func webViewWebContentProcessDidTerminate(_ webView: WKWebView) {
        webView.load(URLRequest(url: Self.home))
    }
}

/// Answers riverblade://game/... with the files that copy-game.sh put in the app.
final class GameFiles: NSObject, WKURLSchemeHandler {
    private let root = Bundle.main.bundleURL.appendingPathComponent("game").standardizedFileURL
    private let types = [
        "html": "text/html; charset=utf-8", "js": "text/javascript; charset=utf-8", "css": "text/css; charset=utf-8",
        "webp": "image/webp", "png": "image/png", "woff2": "font/woff2", "ttf": "font/ttf", "webmanifest": "application/manifest+json",
    ]

    func webView(_ webView: WKWebView, start urlSchemeTask: WKURLSchemeTask) {
        guard let url = urlSchemeTask.request.url else { return }
        var file = root.appendingPathComponent(url.path).standardizedFileURL
        if url.path.isEmpty || url.hasDirectoryPath { file = file.appendingPathComponent("index.html") }
        let data = file.path.hasPrefix(root.path + "/") ? (try? Data(contentsOf: file)) : nil
        let headers = [
            "Content-Type": types[file.pathExtension.lowercased()] ?? "application/octet-stream",
            "Content-Length": String(data?.count ?? 0),
            "Cache-Control": "no-cache", // an app update must never meet an older file
        ]
        urlSchemeTask.didReceive(HTTPURLResponse(url: url, statusCode: data == nil ? 404 : 200, httpVersion: "HTTP/1.1", headerFields: headers)!)
        urlSchemeTask.didReceive(data ?? Data())
        urlSchemeTask.didFinish()
    }

    func webView(_ webView: WKWebView, stop urlSchemeTask: WKURLSchemeTask) {}
}

/// Real iPhone taps in place of the vibration that Safari does not have.
final class Haptics {
    private let light = UIImpactFeedbackGenerator(style: .light)
    private let medium = UIImpactFeedbackGenerator(style: .medium)
    private let heavy = UIImpactFeedbackGenerator(style: .heavy)

    func play(_ pattern: [Double]) {
        var at = 0.0
        for (i, ms) in pattern.enumerated() {
            if i % 2 == 0 {
                let tap = ms <= 20 ? light : ms <= 40 ? medium : heavy
                DispatchQueue.main.asyncAfter(deadline: .now() + at / 1000) { tap.impactOccurred() }
            }
            at += ms
        }
    }
}

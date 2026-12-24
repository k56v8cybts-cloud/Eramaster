import UIKit
import Capacitor

class SceneDelegate: UIResponder, UIWindowSceneDelegate {
    var window: UIWindow?

    func scene(_ scene: UIScene, willConnectTo session: UISceneSession, options connectionOptions: UIScene.ConnectionOptions) {
        guard let windowScene = scene as? UIWindowScene else { return }

        window = UIWindow(windowScene: windowScene)
        let app = CAPBridgeViewController()
        window?.backgroundColor = UIColor(named: "Hintergrund")
        window?.rootViewController = app
        window?.makeKeyAndVisible()

        // Farbe der App statt weißer oder schwarzer Fläche, solange die Inhalte laden
        app.webView?.isOpaque = false
        app.webView?.backgroundColor = UIColor(named: "Hintergrund")
        app.webView?.scrollView.backgroundColor = UIColor(named: "Hintergrund")

        SceneDelegateProxy.shared.scene(scene, willConnectTo: session, options: connectionOptions)
    }

    func scene(_ scene: UIScene, openURLContexts URLContexts: Set<UIOpenURLContext>) {
        SceneDelegateProxy.shared.scene(scene, openURLContexts: URLContexts)
    }

    func scene(_ scene: UIScene, continue userActivity: NSUserActivity) {
        SceneDelegateProxy.shared.scene(scene, continue: userActivity)
    }
}

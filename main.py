import webview
from app import app
import threading

def start_flask():
    app.run(host="127.0.0.1", port=5000, debug=False)

if __name__ == "__main__":
    t = threading.Thread(target=start_flask)
    t.daemon = True
    t.start()

    webview.create_window(
        "Finding Her",
        "http://127.0.0.1:5000",
        fullscreen=True
    )
    webview.start()

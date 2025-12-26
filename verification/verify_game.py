from playwright.sync_api import sync_playwright

def verify_game_lobby():
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        page = browser.new_page()

        # Subscribe to console logs
        page.on("console", lambda msg: print(f"Browser Console: {msg.text}"))
        page.on("pageerror", lambda err: print(f"Browser Error: {err}"))

        # Navigate to the app (running on preview port 3000)
        try:
            print("Navigating to http://localhost:3000...")
            page.goto("http://localhost:3000")

            # Wait for any text to confirm body load
            print("Waiting for content...")
            page.wait_for_selector("body", timeout=5000)

            # Wait for Lobby text with longer timeout
            print("Waiting for Lobby text...")
            page.wait_for_selector("text=DEAD BY DAYLIGHT WEB", timeout=20000)

            # Click 'KILLER' role
            page.click("text=KILLER")

            # Click 'TRAPPER' character
            page.click("text=trapper")

            # Take screenshot of Lobby
            page.screenshot(path="verification/lobby_verification.png")
            print("Lobby screenshot taken.")

            # Start Game
            page.click("text=READY")

            # Wait for Game Canvas
            # We look for the canvas element or the 'Gens Left' text
            print("Waiting for Gameplay...")
            page.wait_for_selector("text=Gens Left: 5", timeout=20000)

            # Wait a bit for 3D scene to render
            page.wait_for_timeout(2000)

            # Take screenshot of Gameplay
            page.screenshot(path="verification/gameplay_verification.png")
            print("Gameplay screenshot taken.")

        except Exception as e:
            print(f"Error: {e}")
            # Take a screenshot of the error state
            page.screenshot(path="verification/error_state.png")
        finally:
            browser.close()

if __name__ == "__main__":
    verify_game_lobby()

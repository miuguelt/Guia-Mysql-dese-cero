from playwright.sync_api import sync_playwright

def verify_app():
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        page = browser.new_page()

        # 1. Load app
        page.goto("http://localhost:4173/")
        page.wait_for_timeout(2000) # wait for wasm to load

        # Take a screenshot of the Learning Mode (default)
        page.screenshot(path="screenshot_learning_mode.png", full_page=True)

        # 2. Switch to Explorer Mode
        explorer_btn = page.get_by_text("Explorador")
        explorer_btn.click()
        page.wait_for_timeout(1000) # wait for animation

        # 3. Type a query in the Monaco editor
        # Monaco editor has a hidden native textarea, we have to click it to focus
        # Then type using the page.keyboard
        editor_area = page.locator(".view-lines")
        editor_area.click()
        page.keyboard.press('Control+A')
        page.keyboard.press('Backspace')
        page.keyboard.type("CREATE TABLE test (id int); INSERT INTO test VALUES (1), (2); SELECT * FROM test;")

        # Click the run button (Ejecutar in spanish)
        run_btn = page.get_by_role("button", name="Ejecutar")
        run_btn.click()
        page.wait_for_timeout(1000) # wait for execution

        # 4. Take screenshot of the Explorer Mode
        page.screenshot(path="screenshot_explorer_mode.png", full_page=True)

        browser.close()

if __name__ == "__main__":
    verify_app()

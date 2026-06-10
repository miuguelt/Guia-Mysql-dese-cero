import pytest
from playwright.sync_api import sync_playwright
import os

def test_free_explorer():
    with sync_playwright() as p:
        browser = p.chromium.launch()
        context = browser.new_context(record_video_dir="/home/jules/verification/videos")
        page = context.new_page()

        print("Navigating to local server...")
        page.goto("http://localhost:5173", wait_until="networkidle")

        print("Clicking Level 5: Explorador Libre")
        page.wait_for_selector("text=Explorador Libre")

        buttons = page.locator("button").all()
        free_explorer_btn = None
        for btn in buttons:
            if "Explorador Libre" in btn.text_content():
                free_explorer_btn = btn
                break

        assert free_explorer_btn is not None
        free_explorer_btn.click()

        print("Waiting for Level 5 load")
        page.wait_for_timeout(3000)

        # Clear existing text first, then fill
        print("Executing CREATE TABLE command")
        sql_create = "CREATE TABLE heroes (id INTEGER PRIMARY KEY, name TEXT);"
        page.evaluate("""(sql) => { if (window.monaco && window.monaco.editor) { window.monaco.editor.getModels()[0].setValue(sql); } }""", sql_create)

        run_btn = page.locator('button', has_text="Ejecutar")
        run_btn.click()

        print("Checking UI for empty DDL validation message")
        page.wait_for_selector("text=Comando Ejecutado")

        print("Executing INSERT command")
        sql_insert = "INSERT INTO heroes (name) VALUES ('Batman');"
        page.evaluate("""(sql) => { if (window.monaco && window.monaco.editor) { window.monaco.editor.getModels()[0].setValue(sql); } }""", sql_insert)
        run_btn.click()
        page.wait_for_timeout(1000)

        print("Executing SELECT command")
        sql_select = "SELECT * FROM heroes;"
        page.evaluate("""(sql) => { if (window.monaco && window.monaco.editor) { window.monaco.editor.getModels()[0].setValue(sql); } }""", sql_select)
        run_btn.click()

        print("Checking UI for results")
        page.wait_for_timeout(2000)

        import os
        os.makedirs("/home/jules/verification/screenshots", exist_ok=True)
        screenshot_path = "/home/jules/verification/screenshots/free_explorer.png"
        page.screenshot(path=screenshot_path)
        print(f"Screenshot saved to {screenshot_path}")

        context.close()
        browser.close()

if __name__ == "__main__":
    test_free_explorer()

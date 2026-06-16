from playwright.sync_api import sync_playwright
import os

os.makedirs('/home/jules/verification/screenshots', exist_ok=True)
os.makedirs('/home/jules/verification/videos', exist_ok=True)

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    context = browser.new_context(
        record_video_dir='/home/jules/verification/videos/',
        record_video_size={'width': 1280, 'height': 720}
    )
    page = context.new_page()

    # Navigate to app
    page.goto("http://localhost:4173/", wait_until="networkidle")
    page.wait_for_timeout(1500)

    # Check default level 1
    page.screenshot(path='/home/jules/verification/screenshots/1-initial.png')

    # Navigate to Free Explorer (Level 5)
    page.get_by_text("1. Explorador Libre").click()
    page.wait_for_timeout(1000)
    page.screenshot(path='/home/jules/verification/screenshots/2-free-explorer.png')

    # Create table to trigger SchemaViewer update
    sql_code = "CREATE TABLE heroes (id INTEGER PRIMARY KEY, nombre TEXT);"
    page.evaluate(f"() => {{ if (window.monaco && window.monaco.editor) window.monaco.editor.getModels()[0].setValue(\"{sql_code}\"); }}")
    page.wait_for_timeout(1000)

    for btn in page.locator('button').all():
        if btn.text_content().strip() == 'Ejecutar':
            btn.click()
            break

    page.wait_for_timeout(1000)
    page.screenshot(path='/home/jules/verification/screenshots/3-after-create.png')

    context.close()
    browser.close()

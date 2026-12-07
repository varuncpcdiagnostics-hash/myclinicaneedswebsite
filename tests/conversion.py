"""Run against the local build with Python Playwright installed."""
import os
from datetime import date, timedelta
from uuid import uuid4

from playwright.sync_api import expect, sync_playwright


base = os.getenv("MCN_TEST_URL", "http://127.0.0.1:3000")

with sync_playwright() as playwright:
    chrome = os.getenv("MCN_TEST_CHROMIUM")
    browser = playwright.chromium.launch(executable_path=chrome)
    page = browser.new_page(viewport={"width": 1440, "height": 900})
    page.goto(base)
    expect(page.get_by_role("heading", name="Powerful Software. Affordable Solutions. Limitless Possibilities.")).to_be_visible()
    page.get_by_role("button", name="Hospital", exact=True).click()
    expect(page.get_by_text("Hospital workflow", exact=True)).to_be_visible()

    page.get_by_role("link", name="Try live demo", exact=True).click()
    expect(page.get_by_role("link", name="Open demo")).to_have_count(6)
    page.goto(base + "/live-demo/lis")
    page.get_by_role("button", name="Start guest demo").click()
    page.get_by_role("button", name="Guided walkthrough").click()
    page.get_by_role("button", name="Registration", exact=True).click()
    page.get_by_role("button", name="Register sample").click()
    expect(page.get_by_role("status")).to_have_text("Fictional entry added.")
    page.get_by_role("button", name="Billing", exact=True).click()
    page.get_by_role("button", name="Post sample charge").click()
    page.get_by_role("button", name="Reports", exact=True).click()
    expect(page.locator(".demo-panel dl")).to_contain_text("100")
    page.get_by_role("button", name="Reset demo data").click()
    expect(page.get_by_text("1 sample entries")).to_be_visible()

    page.set_viewport_size({"width": 390, "height": 844})
    page.get_by_role("button", name="Compact preview").click()
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    page.get_by_role("link", name="Request a full demonstration").click()
    expect(page.get_by_label("Solution")).to_have_value("lis")
    page.get_by_label("Full name").fill("Local Demo Verification")
    page.get_by_label("Work email").fill(f"test-{uuid4().hex}@example.invalid")
    page.get_by_label("Organisation").fill("Local test fixture")
    page.get_by_label("Phone").fill("000")
    page.get_by_label("Preferred date").fill((date.today() + timedelta(days=7)).isoformat())
    page.get_by_role("button", name="Request a demo", exact=True).click()
    expect(page.get_by_text("Enter a valid phone number and preferred date.")).to_be_visible()
    page.get_by_label("Phone").fill("+91 99900 00000")
    page.get_by_role("button", name="Request a demo", exact=True).click()
    expect(page.get_by_role("status")).to_contain_text("Your demo request was received")

    page.goto(base + "/workspace/testimonials")
    expect(page).to_have_url(base + "/login")
    assert page.goto(base + "/products/not-a-product").status == 404
    expect(page.get_by_role("heading", name="Page not found")).to_be_visible()
    browser.close()
    print("Conversion smoke test passed.")




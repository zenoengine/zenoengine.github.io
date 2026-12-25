---
title: Getting started with Selenium in Python
description: How to drive a browser from Python with Selenium 4. No separate driver download needed, plus how to find elements and wait for them.
date: 2021-07-10 12:59:00 +0900
updated: 2026-12-25
tags: [python]
ref: python-selenium
original: https://zenoahn.tistory.com/114
---

Selenium is a tool for controlling a browser from code. You use it to test websites automatically, or to collect data from pages rendered with JavaScript.

## 1. Install

```bash
pip install selenium
```

You used to have to check your browser version and download the matching driver yourself. **Since Selenium 4.6, you don't.** Selenium Manager, which is installed along with it, finds and downloads the right driver for your browser. All you need is Chrome or Firefox installed.

## 2. Try a search

This opens python.org, searches for `pycon` and prints the titles of the results.

```python
from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.common.keys import Keys
from selenium.webdriver.support import expected_conditions as EC
from selenium.webdriver.support.ui import WebDriverWait

driver = webdriver.Chrome()    # Firefox(), Edge() and Safari() also exist

try:
    driver.get("https://www.python.org")
    assert "Python" in driver.title

    search = driver.find_element(By.NAME, "q")
    search.clear()
    search.send_keys("pycon")
    search.send_keys(Keys.RETURN)

    WebDriverWait(driver, 10).until(
        EC.presence_of_element_located((By.CSS_SELECTOR, ".list-recent-events li"))
    )
    for title in driver.find_elements(By.CSS_SELECTOR, ".list-recent-events h3 a"):
        print(title.text)
finally:
    driver.quit()
```

- `find_element` returns the first match, and `find_elements` returns all of them.
- `quit()` shuts the browser down completely. `close()` only closes one window, so the driver can still be running after your code ends. I put `quit()` in `finally` so that it runs even if there is an error along the way.

## 3. Find elements

| Find by | Code |
| --- | --- |
| id | `find_element(By.ID, "login")` |
| name attribute | `find_element(By.NAME, "q")` |
| CSS selector | `find_element(By.CSS_SELECTOR, ".menu a")` |
| Link text | `find_element(By.LINK_TEXT, "Download")` |
| XPath | `find_element(By.XPATH, "//button[text()='OK']")` |

Functions like `find_element_by_name("q")`, which show up a lot in older posts, were removed in Selenium 4.3. Change them to the forms in the table above.

## 4. Wait

The most common error is looking for an element that hasn't appeared yet. If you wait with `time.sleep(3)`, it fails when the page is slow and wastes time when the page is fast. `WebDriverWait` moves on as soon as the condition is met, and raises `TimeoutException` when the time limit passes.

```python
WebDriverWait(driver, 10).until(EC.element_to_be_clickable((By.ID, "submit"))).click()
```

## 5. Run without a window

If you are running on a server or don't need to see the screen, use headless mode.

```python
options = webdriver.ChromeOptions()
options.add_argument("--headless=new")
driver = webdriver.Chrome(options=options)
```

> Before collecting data from someone else's site, check its terms of service and `robots.txt`, and leave enough time between requests. If there is an API, it's better to use that.
{: .note}

For details, see the [official Selenium documentation](https://www.selenium.dev/documentation/). If you are starting a new project, also take a look at [Playwright](https://playwright.dev/python/), which handles the waiting for you.

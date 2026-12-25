---
title: Python Selenium 시작하기
description: 파이썬으로 브라우저를 직접 움직이는 Selenium 4 사용법. 드라이버를 따로 내려받지 않아도 되고, 요소를 찾고 기다리는 방법까지 정리했습니다.
date: 2021-07-10 12:59:00 +0900
updated: 2026-12-25
tags: [python]
ref: python-selenium
original: https://zenoahn.tistory.com/114
---

Selenium은 브라우저를 코드로 조종하는 도구입니다. 웹사이트를 자동으로 테스트하거나, 자바스크립트로 그려지는 페이지에서 자료를 모을 때 씁니다.

## 1. 설치

```bash
pip install selenium
```

예전에는 브라우저의 버전을 확인하고 맞는 드라이버를 직접 내려받아야 했습니다. **Selenium 4.6부터는 필요 없습니다.** 함께 설치되는 Selenium Manager가 브라우저에 맞는 드라이버를 찾아 내려받습니다. 크롬이나 파이어폭스가 설치되어 있기만 하면 됩니다.

## 2. 검색해 보기

python.org를 열어 `pycon`을 검색하고 결과의 제목을 출력합니다.

```python
from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.common.keys import Keys
from selenium.webdriver.support import expected_conditions as EC
from selenium.webdriver.support.ui import WebDriverWait

driver = webdriver.Chrome()    # Firefox(), Edge(), Safari()도 있다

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

- `find_element`는 처음 찾은 하나를, `find_elements`는 전부를 돌려줍니다.
- `quit()`은 브라우저를 완전히 끝냅니다. `close()`는 창 하나만 닫으므로, 코드가 끝난 뒤에도 드라이버가 남아 있을 수 있습니다. 중간에 오류가 나도 끝나도록 `finally`에 넣었습니다.

## 3. 요소 찾기

| 찾는 기준 | 코드 |
| --- | --- |
| id | `find_element(By.ID, "login")` |
| name 속성 | `find_element(By.NAME, "q")` |
| CSS 선택자 | `find_element(By.CSS_SELECTOR, ".menu a")` |
| 링크의 글자 | `find_element(By.LINK_TEXT, "다운로드")` |
| XPath | `find_element(By.XPATH, "//button[text()='확인']")` |

예전 글에 자주 나오는 `find_element_by_name("q")` 같은 함수는 Selenium 4.3에서 없어졌습니다. 위의 표처럼 고칩니다.

## 4. 기다리기

가장 흔한 오류는 요소가 아직 나타나지 않았는데 찾는 것입니다. `time.sleep(3)`으로 기다리면 느릴 때는 실패하고 빠를 때는 시간을 낭비합니다. `WebDriverWait`은 조건이 맞는 순간 바로 넘어가고, 정해진 시간이 지나면 `TimeoutException`을 냅니다.

```python
WebDriverWait(driver, 10).until(EC.element_to_be_clickable((By.ID, "submit"))).click()
```

## 5. 창 없이 실행하기

서버에서 실행하거나 화면이 필요 없다면 헤드리스 모드를 씁니다.

```python
options = webdriver.ChromeOptions()
options.add_argument("--headless=new")
driver = webdriver.Chrome(options=options)
```

> 다른 사람의 사이트에서 자료를 모을 때는 이용 약관과 `robots.txt`를 먼저 확인하고, 요청 사이에 충분히 쉬어야 합니다. API가 있다면 그쪽을 쓰는 것이 좋습니다.
{: .note}

자세한 내용은 [Selenium 공식 문서](https://www.selenium.dev/documentation/)에 있습니다. 새 프로젝트를 시작한다면 기다리는 일을 알아서 해 주는 [Playwright](https://playwright.dev/python/)도 비교해 보세요.

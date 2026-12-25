---
title: SQL과 데이터베이스 기초
description: SQL이 무엇인지, 그리고 MySQL에서 데이터베이스를 만들고 고르고 지우는 명령. 한글과 이모지를 위한 문자 집합까지.
date: 2015-01-17 00:53:00 +0900
updated: 2026-12-25
tags: [database]
ref: sql-database-basics
original: https://zenoahn.tistory.com/2
---

## SQL

SQL(**S**tructured **Q**uery **L**anguage)은 데이터베이스에 데이터를 저장하고 꺼내 오는 데 쓰는 표준 언어입니다. 이 글은 [생활코딩](https://opentutorials.org/course/195/1404) 강의를 들으며 MySQL 기준으로 정리한 것입니다.

## 데이터베이스

데이터가 실제로 쌓이는 곳은 테이블이고, 데이터베이스는 그 테이블들을 묶는 상위 단위입니다. 보통 서비스 하나에 데이터베이스 하나를 만들고 그 안에 테이블을 여러 개 둡니다.

MySQL에 접속합니다.

```bash
mysql -u root -p
```

```sql
-- 만들기
CREATE DATABASE school CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;

-- 모든 데이터베이스 보기
SHOW DATABASES;

-- 사용할 데이터베이스 고르기
USE school;

-- 지우기
DROP DATABASE school;
```

> `DROP DATABASE`는 확인을 묻지 않고 안에 있는 테이블까지 모두 지웁니다. 되돌릴 수 없으니 이름을 한 번 더 확인하고 실행하세요.
{: .warning}

## 문자 집합은 utf8이 아니라 utf8mb4

처음에는 `CHARACTER SET utf8`로 만들었는데, MySQL의 `utf8`은 글자 하나에 최대 3바이트까지만 쓰는 반쪽짜리입니다. 한글은 3바이트라 괜찮지만 이모지는 4바이트라서 저장할 때 오류가 납니다.

```text
ERROR 1366 (HY000): Incorrect string value: '\xF0\x9F\x98\x80' for column 's' at row 1
```

`utf8mb4`는 진짜 UTF-8입니다. MySQL 8.0부터는 이것이 기본값이라 `CHARACTER SET` 부분을 생략해도 됩니다.

`COLLATE`는 글자를 비교하고 정렬하는 규칙입니다. 이름 끝의 `ai_ci`는 악센트(accent)와 대소문자(case)를 구분하지 않는다는 뜻이라, `'Kim' = 'kim'`이 참이 됩니다.

## 더 보기

- 다음 글: [MySQL 테이블 만들기, 고치기, 지우기](/mysql-tables/)
- [MySQL 공식 매뉴얼](https://dev.mysql.com/doc/refman/8.4/en/)
- [W3Schools SQL 튜토리얼](https://www.w3schools.com/sql/)

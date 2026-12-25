---
title: MySQL 테이블 만들기, 고치기, 지우기
description: 테이블을 만들고, 행을 넣고 고치고 지우고, 구조를 바꾸는 기본 명령과 데이터 타입 정리.
date: 2015-01-17 01:18:00 +0900
updated: 2026-12-25
tags: [database]
ref: mysql-tables
original: https://zenoahn.tistory.com/3
---

테이블은 데이터가 실제로 저장되는 곳이고, 스키마(schema)는 테이블에 어떤 데이터를 어떤 형식으로 담을지 정한 구조입니다. [SQL과 데이터베이스 기초](/sql-database-basics/)에서 이어지는 글이고, 예제는 모두 MySQL 8.0에서 실행해 확인했습니다.

## 테이블 만들기

칼럼마다 이름과 데이터 타입을 정합니다.

```sql
CREATE TABLE student (
  id       INT UNSIGNED NOT NULL AUTO_INCREMENT,
  name     VARCHAR(20)  NOT NULL,
  sex      ENUM('남자', '여자') NOT NULL,
  address  VARCHAR(50)  NOT NULL,
  birthday DATE         NOT NULL,
  PRIMARY KEY (id)
);
```

- `NOT NULL`: 값을 비워 둘 수 없습니다.
- `AUTO_INCREMENT`: 행을 넣을 때마다 번호가 하나씩 올라갑니다.
- `PRIMARY KEY`: 행을 구분하는 기준입니다. 같은 값이 두 번 들어갈 수 없습니다.

만든 테이블을 확인합니다.

```sql
SHOW TABLES;
DESC student;
```

## 행 넣기, 보기, 고치기, 지우기

```sql
INSERT INTO student (name, sex, address, birthday)
VALUES ('김철수', '남자', '서울', '1995-03-02'),
       ('이영희', '여자', '부산', '1996-11-20');

SELECT name, address FROM student WHERE sex = '여자';

UPDATE student SET address = '대전' WHERE id = 2;

DELETE FROM student WHERE id = 1;
```

> `UPDATE`와 `DELETE`에서 `WHERE`를 빠뜨리면 **모든 행**이 바뀌거나 지워집니다. `mysql --safe-updates`로 접속하면 키를 조건으로 쓰지 않은 `UPDATE`와 `DELETE`를 막아 줍니다.
{: .warning}

## 구조 바꾸기

이미 만든 테이블은 `ALTER TABLE`로 고칩니다.

```sql
ALTER TABLE student ADD COLUMN phone VARCHAR(20);
ALTER TABLE student MODIFY COLUMN address VARCHAR(100) NOT NULL;
ALTER TABLE student RENAME COLUMN phone TO mobile;
ALTER TABLE student DROP COLUMN mobile;
```

`RENAME COLUMN`은 MySQL 8.0부터 됩니다. 그 전 버전에서는 `CHANGE phone mobile VARCHAR(20)`을 씁니다.

## 테이블 지우기

```sql
TRUNCATE TABLE student;  -- 구조는 두고 행만 모두 지운다
DROP TABLE student;      -- 테이블을 통째로 지운다
```

## 데이터 타입

### 문자

| 타입 | 크기 | 쓰임 |
| --- | --- | --- |
| `CHAR(n)` | 고정 n글자, 최대 255 | 국가 코드처럼 길이가 늘 같은 값 |
| `VARCHAR(n)` | 최대 n글자 | 이름, 주소처럼 길이가 다른 값 |
| `TINYTEXT` | 255바이트 | |
| `TEXT` | 65,535바이트 | 본문처럼 긴 글 |
| `MEDIUMTEXT` | 16,777,215바이트 | |
| `LONGTEXT` | 4,294,967,295바이트 | |
| `BLOB` 계열 | `TEXT` 계열과 같음 | 그림 같은 이진 데이터 |

`CHAR`와 `VARCHAR`의 n은 글자 수지만 `TEXT` 계열은 바이트 수입니다. `utf8mb4`에서 한글은 3바이트이므로 `TEXT`에는 한글이 약 21,800자까지 들어갑니다.

### 숫자

| 타입 | 범위 | `UNSIGNED`일 때 |
| --- | --- | --- |
| `TINYINT` | -128 ~ 127 | 0 ~ 255 |
| `SMALLINT` | -32,768 ~ 32,767 | 0 ~ 65,535 |
| `MEDIUMINT` | -8,388,608 ~ 8,388,607 | 0 ~ 16,777,215 |
| `INT` | 약 ±21억 | 0 ~ 약 42억 |
| `BIGINT` | 약 ±922경 | 0 ~ 약 1,844경 |

| 타입 | 특징 |
| --- | --- |
| `FLOAT` | 4바이트 부동소수점. 약 7자리까지 정확하다 |
| `DOUBLE` | 8바이트 부동소수점. 약 15자리까지 정확하다 |
| `DECIMAL(전체, 소수)` | 적은 자릿수까지 정확하게 저장한다 |

부동소수점은 근삿값입니다. `DOUBLE` 칼럼에 넣은 0.1과 0.2를 더하면 0.30000000000000004가 나옵니다. 돈처럼 정확해야 하는 값은 `DECIMAL(10, 2)`로 저장합니다.

### 날짜와 시간

| 타입 | 형식 | 특징 |
| --- | --- | --- |
| `DATE` | `YYYY-MM-DD` | 날짜만 |
| `TIME` | `HH:MM:SS` | 시간만 |
| `DATETIME` | `YYYY-MM-DD HH:MM:SS` | 입력한 값을 그대로 저장 |
| `TIMESTAMP` | `YYYY-MM-DD HH:MM:SS` | UTC로 저장하고 접속한 시간대로 바꿔 보여 준다. 2038년 1월까지만 저장된다 |

### 정해진 값

| 타입 | 특징 |
| --- | --- |
| `ENUM('a', 'b')` | 목록에 있는 값 중 하나만 |
| `SET('a', 'b', 'c')` | 목록에 있는 값 중 여러 개. `'a,c'`처럼 넣는다 |

`ENUM`에 목록에 없는 값을 넣으면 오류가 납니다. 나중에 값을 추가하려면 `ALTER TABLE`을 해야 하므로, 자주 바뀌는 목록이라면 별도 테이블로 빼는 편이 낫습니다.

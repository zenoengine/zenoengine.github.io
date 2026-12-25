---
title: SQL and database basics
description: What SQL is, how to create, select and drop a database in MySQL, and which character set to use for emoji and non-ASCII text.
date: 2015-01-17 00:53:00 +0900
updated: 2026-12-25
tags: [database]
ref: sql-database-basics
original: https://zenoahn.tistory.com/2
---

## SQL

SQL (**S**tructured **Q**uery **L**anguage) is the standard language for storing data in a database and getting it back out. These are my notes from the [Opentutorials](https://opentutorials.org/course/195/1404) lectures (in Korean), based on MySQL.

## Databases

The data itself goes into tables, and a database is the larger unit that groups those tables. Usually you create one database per service and keep several tables in it.

Connect to MySQL.

```bash
mysql -u root -p
```

```sql
-- Create
CREATE DATABASE school CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;

-- List all databases
SHOW DATABASES;

-- Select the database to use
USE school;

-- Delete
DROP DATABASE school;
```

> `DROP DATABASE` deletes everything, including the tables inside, without asking for confirmation. It can't be undone, so check the name once more before you run it.
{: .warning}

## Use utf8mb4, not utf8, as the character set

At first I created databases with `CHARACTER SET utf8`, but MySQL's `utf8` is only half of UTF-8. It uses at most 3 bytes per character. Korean characters take 3 bytes, so they are fine, but emoji take 4 bytes and cause an error when you store them.

```text
ERROR 1366 (HY000): Incorrect string value: '\xF0\x9F\x98\x80' for column 's' at row 1
```

`utf8mb4` is real UTF-8. It is the default from MySQL 8.0, so you can leave out the `CHARACTER SET` part.

`COLLATE` sets the rules for comparing and sorting characters. The `ai_ci` at the end of the name means accent-insensitive and case-insensitive, so `'Kim' = 'kim'` is true.

## Further reading

- Next post: [Creating, changing and dropping MySQL tables](/en/mysql-tables/)
- [MySQL Reference Manual](https://dev.mysql.com/doc/refman/8.4/en/)
- [W3Schools SQL Tutorial](https://www.w3schools.com/sql/)

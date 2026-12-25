---
title: Creating, changing and dropping MySQL tables
description: Basic commands for creating tables, working with rows and changing the structure, plus a summary of the data types.
date: 2015-01-17 01:18:00 +0900
updated: 2026-12-25
tags: [database]
ref: mysql-tables
original: https://zenoahn.tistory.com/3
---

A table is where the data is actually stored. The schema is the structure that decides what data goes into a table and in what format. This follows on from [SQL and database basics](/en/sql-database-basics/), and I ran every example on MySQL 8.0 to check it.

## Creating a table

Give each column a name and a data type.

```sql
CREATE TABLE student (
  id       INT UNSIGNED NOT NULL AUTO_INCREMENT,
  name     VARCHAR(20)  NOT NULL,
  sex      ENUM('male', 'female') NOT NULL,
  address  VARCHAR(50)  NOT NULL,
  birthday DATE         NOT NULL,
  PRIMARY KEY (id)
);
```

- `NOT NULL`: the value can't be left empty.
- `AUTO_INCREMENT`: the number goes up by one each time you insert a row.
- `PRIMARY KEY`: what identifies a row. The same value can't appear twice.

Check the table you made.

```sql
SHOW TABLES;
DESC student;
```

## Inserting, reading, updating and deleting rows

```sql
INSERT INTO student (name, sex, address, birthday)
VALUES ('Kim', 'male', 'Seoul', '1995-03-02'),
       ('Lee', 'female', 'Busan', '1996-11-20');

SELECT name, address FROM student WHERE sex = 'female';

UPDATE student SET address = 'Daejeon' WHERE id = 2;

DELETE FROM student WHERE id = 1;
```

> If you forget `WHERE` in an `UPDATE` or `DELETE`, **every row** is changed or deleted. Connecting with `mysql --safe-updates` blocks any `UPDATE` or `DELETE` that doesn't use a key in its condition.
{: .warning}

## Changing the structure

Use `ALTER TABLE` to change a table that already exists.

```sql
ALTER TABLE student ADD COLUMN phone VARCHAR(20);
ALTER TABLE student MODIFY COLUMN address VARCHAR(100) NOT NULL;
ALTER TABLE student RENAME COLUMN phone TO mobile;
ALTER TABLE student DROP COLUMN mobile;
```

`RENAME COLUMN` works from MySQL 8.0. On earlier versions, use `CHANGE phone mobile VARCHAR(20)`.

## Dropping a table

```sql
TRUNCATE TABLE student;  -- keeps the structure and deletes all rows
DROP TABLE student;      -- deletes the whole table
```

## Data types

### Text

| Type | Size | Use |
| --- | --- | --- |
| `CHAR(n)` | Fixed at n characters, up to 255 | Values that always have the same length, such as country codes |
| `VARCHAR(n)` | Up to n characters | Values that vary in length, such as names and addresses |
| `TINYTEXT` | 255 bytes | |
| `TEXT` | 65,535 bytes | Long text, such as the body of a post |
| `MEDIUMTEXT` | 16,777,215 bytes | |
| `LONGTEXT` | 4,294,967,295 bytes | |
| `BLOB` family | Same as the `TEXT` family | Binary data, such as images |

The n in `CHAR` and `VARCHAR` counts characters, but the `TEXT` family counts bytes. In `utf8mb4` a Korean character takes 3 bytes, for example, so `TEXT` holds about 21,800 of them.

### Numbers

| Type | Range | With `UNSIGNED` |
| --- | --- | --- |
| `TINYINT` | -128 to 127 | 0 to 255 |
| `SMALLINT` | -32,768 to 32,767 | 0 to 65,535 |
| `MEDIUMINT` | -8,388,608 to 8,388,607 | 0 to 16,777,215 |
| `INT` | About ±2.1 billion | 0 to about 4.2 billion |
| `BIGINT` | About ±9.22 quintillion | 0 to about 18.44 quintillion |

| Type | Notes |
| --- | --- |
| `FLOAT` | 4-byte floating point. Accurate to about 7 digits |
| `DOUBLE` | 8-byte floating point. Accurate to about 15 digits |
| `DECIMAL(total, decimals)` | Stores the exact value up to the digits you specify |

Floating point values are approximations. If you add 0.1 and 0.2 stored in `DOUBLE` columns, you get 0.30000000000000004. Store values that must be exact, such as money, as `DECIMAL(10, 2)`.

### Date and time

| Type | Format | Notes |
| --- | --- | --- |
| `DATE` | `YYYY-MM-DD` | Date only |
| `TIME` | `HH:MM:SS` | Time only |
| `DATETIME` | `YYYY-MM-DD HH:MM:SS` | Stores the value exactly as entered |
| `TIMESTAMP` | `YYYY-MM-DD HH:MM:SS` | Stored in UTC and shown in the time zone of the connection. Only goes up to January 2038 |

### Fixed sets of values

| Type | Notes |
| --- | --- |
| `ENUM('a', 'b')` | Exactly one value from the list |
| `SET('a', 'b', 'c')` | Any number of values from the list, entered like `'a,c'` |

Inserting a value that isn't in the `ENUM` list is an error. Adding a value later takes an `ALTER TABLE`, so if the list changes often, it is better to move it to a separate table.

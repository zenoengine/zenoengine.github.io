---
title: MongoDB 접속, 사용자와 컬렉션 만들기
description: mongosh로 접속하고, 데이터베이스와 사용자를 만들고, 문서를 넣고 찾는 기본 명령.
date: 2016-04-18 20:07:00 +0900
updated: 2026-12-25
tags: [database]
ref: mongodb-basics
original: https://zenoahn.tistory.com/21
---

MongoDB를 처음 쓸 때 자주 찾아보게 되는 명령을 모았습니다. 예전에는 `mongo`라는 셸을 썼는데 MongoDB 6.0에서 없어졌고, 지금은 `mongosh`를 씁니다.

## 접속

```bash
mongosh "mongodb://server_ip:27017/shop" -u shop_owner -p
```

`-p` 뒤에 비밀번호를 적지 않으면 접속할 때 물어봅니다. 비밀번호가 셸 기록에 남지 않아 이쪽이 안전합니다.

이미 접속한 상태에서 로그인할 수도 있습니다.

```js
use shop
db.auth("shop_owner", passwordPrompt())
```

### Authentication failed가 나온다면

사용자는 **만들어진 데이터베이스에 속합니다**. 비밀번호가 맞아도 다른 데이터베이스에 접속하면서 로그인하면 실패합니다. 이때는 사용자가 있는 데이터베이스를 따로 알려 줍니다.

```bash
mongosh "mongodb://server_ip:27017/test" -u shop_owner -p \
  --authenticationDatabase shop
```

## 데이터베이스 만들기

만드는 명령이 따로 없습니다. `use`로 이동한 뒤 데이터를 처음 넣을 때 생깁니다. 그래서 `use shop`만 하고 `show dbs`를 보면 아직 목록에 없습니다.

```js
use shop
show dbs
```

## 사용자 만들기

```js
use shop
db.createUser({
  user: "shop_owner",
  pwd: passwordPrompt(),
  roles: [{ role: "dbOwner", db: "shop" }]
})
```

역할(role)은 권한 묶음입니다. 쓸 수 있는 역할은 `show roles`로 봅니다. 자주 쓰는 것은 읽기만 하는 `read`, 읽고 쓰는 `readWrite`, 그 데이터베이스의 모든 권한을 가진 `dbOwner`입니다. 애플리케이션에는 `readWrite`면 충분합니다.

> 사용자를 만들어도 **인증은 기본으로 꺼져 있습니다**. `mongod.conf`의 `security.authorization`을 `enabled`로 바꾸거나 `mongod --auth`로 실행해야 로그인하지 않은 접속을 막을 수 있습니다. 외부에 열린 서버라면 꼭 켜야 합니다.
{: .warning}

## 컬렉션과 문서

컬렉션은 관계형 데이터베이스의 테이블, 문서(document)는 행에 해당합니다. 컬렉션도 문서를 처음 넣을 때 저절로 생기므로 `createCollection`은 옵션을 지정할 때만 필요합니다.

```js
db.createCollection("products")

// 넣기
db.products.insertOne({ name: "keyboard", price: 50 })
db.products.insertMany([
  { name: "mouse", price: 20 },
  { name: "monitor", price: 200 }
])

// 가격이 100보다 작은 문서 찾기
db.products.find({ price: { $lt: 100 } })

// 고치기
db.products.updateOne({ name: "mouse" }, { $set: { price: 25 } })

// 지우기
db.products.deleteOne({ name: "monitor" })
```

예전 글에는 `insert()`로 적혀 있는 경우가 많은데, 지금은 `insertOne()`과 `insertMany()`로 나누어 씁니다.

참고: [mongosh 문서](https://www.mongodb.com/docs/mongodb-shell/), [기본 제공 역할](https://www.mongodb.com/docs/manual/reference/built-in-roles/)

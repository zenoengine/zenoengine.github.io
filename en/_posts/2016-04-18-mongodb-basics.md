---
title: Connecting to MongoDB and creating users and collections
description: Basic commands for connecting with mongosh, creating databases and users, and inserting and finding documents.
date: 2016-04-18 20:07:00 +0900
updated: 2026-12-25
tags: [database]
ref: mongodb-basics
original: https://zenoahn.tistory.com/21
---

These are the commands I kept looking up when I started using MongoDB. The shell used to be `mongo`, but it was removed in MongoDB 6.0. Now it is `mongosh`.

## Connecting

```bash
mongosh "mongodb://server_ip:27017/shop" -u shop_owner -p
```

If you don't write a password after `-p`, you are asked for it when you connect. This is safer, because the password doesn't end up in your shell history.

You can also log in after you have connected.

```js
use shop
db.auth("shop_owner", passwordPrompt())
```

### If you get Authentication failed

A user **belongs to the database it was created in**. Even with the right password, logging in fails if you do it while connecting to a different database. In that case, say which database the user is in.

```bash
mongosh "mongodb://server_ip:27017/test" -u shop_owner -p \
  --authenticationDatabase shop
```

## Creating a database

There is no command for this. You switch to it with `use`, and it is created when you first insert data. So if you only run `use shop` and then check `show dbs`, it is not in the list yet.

```js
use shop
show dbs
```

## Creating a user

```js
use shop
db.createUser({
  user: "shop_owner",
  pwd: passwordPrompt(),
  roles: [{ role: "dbOwner", db: "shop" }]
})
```

A role is a set of permissions. `show roles` lists the ones available. The common ones are `read` for reading only, `readWrite` for reading and writing, and `dbOwner`, which has every permission on that database. For an application, `readWrite` is enough.

> Even after you create users, **authentication is off by default**. To block connections that haven't logged in, set `security.authorization` to `enabled` in `mongod.conf` or start the server with `mongod --auth`. If the server is reachable from outside, you must turn this on.
{: .warning}

## Collections and documents

A collection corresponds to a table in a relational database, and a document to a row. A collection is also created automatically when you first insert a document, so you only need `createCollection` when you want to set options.

```js
db.createCollection("products")

// Insert
db.products.insertOne({ name: "keyboard", price: 50 })
db.products.insertMany([
  { name: "mouse", price: 20 },
  { name: "monitor", price: 200 }
])

// Find documents with a price below 100
db.products.find({ price: { $lt: 100 } })

// Update
db.products.updateOne({ name: "mouse" }, { $set: { price: 25 } })

// Delete
db.products.deleteOne({ name: "monitor" })
```

Older posts often use `insert()`. It is now split into `insertOne()` and `insertMany()`.

References: [mongosh documentation](https://www.mongodb.com/docs/mongodb-shell/), [Built-in roles](https://www.mongodb.com/docs/manual/reference/built-in-roles/)

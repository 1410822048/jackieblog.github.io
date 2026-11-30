---
title: "MERN 專案STEP"
date: "2024-08-24"
category: "教程"
tags:
  - "MERN"
  - "MongoDB"
  - "Express.js"
  - "React"
  - "Node.js"
  - "全端開發"
---

## 什麼是 MERN Stack？

MERN 代表 **MongoDB, Express, React, Node.js**，是一套強大的全端開發技術棧，讓開發者能夠以 **JavaScript** 打造從後端到前端的完整應用程式。

-   **MongoDB**: NoSQL 資料庫，適合儲存 JSON 格式的文件型資料。
-   **Express**: Node.js 上的輕量框架，提供後端 API 和中介軟體功能。
-   **React**: 用於建構前端用戶界面 (UI) 的 JavaScript 函式庫。
-   **Node.js**: 提供後端運行環境，可執行 JavaScript 程式碼。

<!-- more -->

> 📝 **2026/11 更新**：前端改用 Vite（Create React App 已停止維護）、React Router v7；後端改用 Express 5、Mongoose 新版的 async middleware、`Authorization: Bearer` 標準格式的 JWT（加上過期時間），並修正幾個會讓程式跑不起來的錯誤與安全問題（回傳密碼雜湊、更新資料時繞過加密等）。

* * *

## MERN 專案架構概覽

本教程完成後的專案結構如下：

```text
my-mern-project/
├── models/ # MongoDB 資料模型
│ ├── index.js
│ └── user-model.js
├── routes/ # Express 路由和 API
│ ├── index.js
│ └── auth.js
├── middleware/
│ └── auth.js # JWT 驗證
├── validation.js # Joi 驗證規則
├── server.js # Node.js 伺服器入口
├── .env # 環境變數配置（不要上傳到 Git）
├── package.json # 依賴與腳本設定
└── client/ # 前端 React（Vite）
  ├── index.html
  └── src/
    ├── components/ # React 組件
    ├── services/ # 與後端溝通的 API
    ├── App.jsx # 路由設定
    └── main.jsx # React 應用入口
```

## 專案步驟與核心功能

### 1\. 初始化專案

請先安裝 [Node.js](https://nodejs.org/) 22 以上的版本（建議用 LTS 版），打開 VS Code 在終端運行以下指令：

```bash
npm init -y
npm install express mongoose bcrypt
```

在根目錄建立 `.env`，存放不能寫死在程式碼裡的設定：

```text
MONGODB_URI="mongodb://127.0.0.1:27017/MernDB"
JWT_SECRET="一串夠長的隨機字串"
PORT=8080
```

JWT\_SECRET 可以用這行指令產生：

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

再建立 `.gitignore`，避免把密鑰和 node\_modules 推上 GitHub：

```text
node_modules
.env
```

最後在 package.json 加上啟動腳本。Node.js 現在內建 `--env-file` 讀取 .env、`--watch` 存檔自動重啟，不需要再裝 dotenv 和 nodemon：

```json
"scripts": {
  "dev": "node --watch --env-file=.env server.js",
  "start": "node --env-file=.env server.js"
}
```

之後用 `npm run dev` 啟動後端。

### 2\. 設置 MongoDB 資料庫

在根目錄創建 server.js 並設置 MongoDB 資料庫。你可以在 MongoDB Atlas 或本地端設置資料庫，連線字串放在 .env 的 MONGODB\_URI：

```js
const mongoose = require("mongoose");
// 本地端：mongodb://127.0.0.1:27017/資料庫名稱
// Atlas：到 Atlas 後台按 Connect 複製 mongodb+srv://... 的連線字串
mongoose
  .connect(process.env.MONGODB_URI)
  .then(() => console.log("MongoDB 連線成功"))
  .catch((err) => console.error("MongoDB 連線失敗:", err));
```

### 3\. 建立資料模型

新建一個 models 資料夾並在其中建立 user-model.js。以下是基礎的 Schema 條件建置：

```js
const mongoose = require("mongoose");
const { Schema } = mongoose;

const userSchema = new Schema(
  {
    username: {
      type: String,
      required: true,
      minlength: [3, "請至少輸入三個字元"],
      maxlength: [12, "超出字數限制!!"],
    },
    email: {
      type: String,
      required: true,
      unique: true, // 建立唯一索引，同一個信箱不能註冊兩次
      lowercase: true,
      trim: true,
    },
    password: {
      // 這裡存的是 bcrypt 加密後的雜湊（固定 60 個字元），
      // 所以密碼長度、格式的規則不寫在這裡，交給步驟 4 的 Joi 驗證
      type: String,
      required: true,
    },
    role: {
      type: String,
      required: true,
      enum: ["Student", "Instructor"],
    },
  },
  {
    timestamps: true, // 自動加上 createdAt、updatedAt
    toJSON: {
      // 把 user 轉成 JSON 回傳給前端時，自動拿掉密碼雜湊
      transform(doc, ret) {
        delete ret.password;
        return ret;
      },
    },
  }
);
```

建立 model 的方法，並透過 bcrypt 在 save 動作前把密碼加密：

-   [bcrypt](https://www.npmjs.com/package/bcrypt)

```js
const bcrypt = require("bcrypt");
const saltRounds = 12; // 加密複雜度，每 +1 運算時間就翻倍，一般建議 10–12

userSchema.methods.isStudent = function () {
  return this.role === "Student"; // 無法用 arrow fc 會抓不到 this
};

userSchema.methods.isInstructor = function () {
  return this.role === "Instructor";
};

userSchema.methods.comparePassword = function (password) {
  return bcrypt.compare(password, this.password); // 回傳 Promise<boolean>
};

userSchema.pre("save", async function () {
  // 表示在 save 前觸發此 fc
  // isModified 確認密碼是否被修改過（新文件也算），沒改就不重新加密
  if (this.isModified("password")) {
    this.password = await bcrypt.hash(this.password, saltRounds);
  }
  // async 函式不需要再呼叫 next()，新版 Mongoose 已經移除這個參數
});

module.exports = mongoose.model("User", userSchema);
```

在 models 資料夾建立 index.js，方便其他檔案引入：

```js
module.exports = { User: require("./user-model") };
```

### 4\. 使用 Joi 進行數據驗證

安裝 Joi 來自定義驗證規則：

-   [Joi](https://www.npmjs.com/package/joi)

```bash
npm i joi
```

在根目錄建立 validation.js，用於驗證用戶經過 Routes 的數據格式是否符合要求（長度、格式、必填）。至於「信箱是否已被註冊」需要查資料庫，Joi 做不到，會在步驟 6 的 route 裡處理：

```js
const Joi = require("joi");

const username = Joi.string().min(3).max(12).messages({
  "string.min": "用戶名稱長度至少 3 個字元。",
  "string.max": "用戶名稱長度不能超過 12 個字元。",
  "string.empty": "用戶名稱不能為空。",
  "any.required": "用戶名稱為必填項。",
});

const password = Joi.string()
  .min(8)
  .max(64)
  .pattern(/^(?=.*[A-Za-z])(?=.*\d)/) // 至少一個英文字母和一個數字，允許符號
  .messages({
    "string.min": "密碼至少 8 個字元。",
    "string.max": "密碼不能超過 64 個字元。",
    "string.pattern.base": "密碼必須至少包含一個英文字母和一個數字。",
    "string.empty": "密碼不能為空。",
    "any.required": "密碼為必填項。",
  });

const registerValidation = (data) => {
  const schema = Joi.object({
    username: username.required(),
    email: Joi.string().email().max(254).required().messages({
      "string.email": "請輸入有效的電子郵件地址。",
      "string.max": "電子信箱太長了。",
      "string.empty": "電子信箱不能為空。",
      "any.required": "電子信箱為必填項。",
    }),
    password: password.required(),
    role: Joi.string()
      .valid("Student", "Instructor") // 限制為 "Student" 或 "Instructor"
      .required()
      .messages({
        "string.empty": "身份不能為空。",
        "any.required": "身份為必填項。",
        "any.only": "身份必須是 Student 或 Instructor。",
      }),
  });
  return schema.validate(data);
};

const loginValidation = (data) => {
  const schema = Joi.object({
    email: Joi.string().email().required().messages({
      "string.email": "🚫請輸入有效的電子郵件地址。",
      "string.empty": "🚫電子信箱不能為空。",
      "any.required": "電子信箱為必填項。",
    }),
    password: Joi.string().required().messages({
      "string.empty": "🚫密碼不能為空。",
      "any.required": "密碼為必填項。",
    }),
  });
  return schema.validate(data);
};

// 修改資料：只允許改用戶名稱和密碼，送其他欄位（例如 role）會被擋下
const editValidation = (data) => {
  const schema = Joi.object({ username, password })
    .min(1)
    .messages({
      "object.min": "沒有提供更新資料。",
      "object.unknown": "只能修改用戶名稱或密碼。",
    });
  return schema.validate(data);
};

module.exports = { registerValidation, loginValidation, editValidation };
```

### 5\. 建立 JWT 驗證的 middleware

透過 JWT 來驗證身份等相關資訊：

-   [jsonwebtoken](https://www.npmjs.com/package/jsonwebtoken)

```bash
npm install jsonwebtoken
```

前端會用標準的 `Authorization: Bearer <token>` 格式把 token 送過來。在根目錄建立 middleware 資料夾，並在其中建立 auth.js：

```js
const JWT = require("jsonwebtoken"); // JWT 驗證

// 驗證 token
function authenticateToken(req, res, next) {
  const [scheme, token] = (req.get("Authorization") ?? "").split(" ");

  if (scheme !== "Bearer" || !token) {
    return res.status(401).json({ error: "沒有提供 token" });
  }

  try {
    req.user = JWT.verify(token, process.env.JWT_SECRET); // 保存解析後的用戶信息 { _id, email, iat, exp }
    next(); // 通過驗證，繼續執行後續的路由
  } catch {
    return res.status(401).json({ error: "token 無效或已過期，請重新登入" });
  }
}

module.exports = authenticateToken;
```

### 6\. 設計 RESTful API，例如用於管理用戶的 CRUD 功能：

在 routes 資料夾建立 auth.js，所有錯誤都統一回傳 `{ error: "訊息" }`，前端處理起來比較方便。

建立使用者

```js
const router = require("express").Router();
const JWT = require("jsonwebtoken");
const { User } = require("../models");
const authenticateToken = require("../middleware/auth");
const {
  registerValidation,
  loginValidation,
  editValidation,
} = require("../validation");

router.post("/register", async (req, res) => {
  const { error, value } = registerValidation(req.body); // 確認數據是否符合規定
  if (error) {
    return res.status(400).json({ error: error.details[0].message });
  }
  const { username, email, password, role } = value;

  if (await User.exists({ email })) {
    return res.status(400).json({ error: "該信箱已被註冊，請更換別的信箱。" });
  }
  try {
    // 密碼會在 pre("save") 自動加密，回傳時 toJSON 也會自動拿掉密碼
    const newUser = await User.create({ username, email, password, role });
    return res.status(201).json({ msg: "使用者成功儲存", user: newUser });
  } catch (e) {
    return res.status(500).json({ error: "無法儲存使用者" });
  }
});
```

用戶登入

```js
router.post("/login", async (req, res) => {
  const { error, value } = loginValidation(req.body);
  if (error) {
    return res.status(400).json({ error: error.details[0].message });
  }

  const user = await User.findOne({ email: value.email });
  // 信箱不存在或密碼錯誤都回同一句話，避免被拿來試探哪些信箱註冊過
  if (!user || !(await user.comparePassword(value.password))) {
    return res.status(401).json({ error: "信箱或密碼錯誤" });
  }

  const token = JWT.sign(
    { _id: user._id.toString(), email: user.email },
    process.env.JWT_SECRET,
    { expiresIn: "7d" } // 一定要設過期時間，不然 token 外洩就永久有效
  );
  return res.json({ msg: "成功登入", token, user });
});
```

用戶資料修改

```js
router.patch("/:_id", authenticateToken, async (req, res) => {
  const { _id } = req.params;

  // 驗證當前用戶是否與要修改的用戶相同
  if (_id !== req.user._id) {
    return res.status(403).json({ error: "您無權更改此資料" });
  }

  // 驗證請求數據，value 只會留下 Joi 允許的欄位
  const { error, value } = editValidation(req.body);
  if (error) {
    return res.status(400).json({ error: error.details[0].message });
  }

  try {
    const user = await User.findById(_id);
    if (!user) {
      return res.status(404).json({ error: "找不到此用戶" });
    }

    // 用 save() 而不是 findByIdAndUpdate()：
    // findByIdAndUpdate 不會觸發 pre("save")，新密碼就會以明碼存進資料庫
    Object.assign(user, value);
    await user.save();

    return res.json({ msg: "資料已更新", user });
  } catch (e) {
    return res.status(500).json({ error: "更新失敗" });
  }
});

module.exports = router;
```

在 routes 資料夾建立 index.js：

```js
module.exports = { auth: require("./auth") };
```

<div class="pagination"><a href="/2024/08/24/MERN/" class="page-link current">1</a> <a href="/2024/08/24/MERNP2/" class="page-link">2</a> <a href="/2024/08/24/MERNP3/" class="page-link">3</a></div>

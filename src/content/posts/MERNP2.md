---
title: "MERN 專案STEP"
date: "2024-08-24"
hidden: true
---

### 7\. 安裝 cors

前端（Vite 開發伺服器在 `localhost:5173`）和後端（`localhost:8080`）的 port 不同，對瀏覽器來說是不同「來源」(origin)，預設會擋下跨來源請求，所以後端需要 cors 來允許前端呼叫

```bash
npm install cors
```

### 8\. 完成 server.js

在 server.js 中導入 Express、cors 和剛剛建立的 Routes，以便應用程式能夠處理相關的 API 請求

```js
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const authRoute = require("./routes").auth;

const app = express();

mongoose
  .connect(process.env.MONGODB_URI)
  .then(() => console.log("MongoDB 連線成功"))
  .catch((err) => console.error("MongoDB 連線失敗:", err));

app.use(cors({ origin: "http://localhost:5173" })); // 只允許前端的來源，部署後改成正式網址
app.use(express.json()); // 解析 JSON 格式的 body，沒有這行 req.body 會是 undefined
// 前端用 axios 送 JSON，所以不需要 express.urlencoded()（那是傳統 HTML form 直接送出時用的）

app.use("/api/user", authRoute);

const PORT = process.env.PORT ?? 8080;
app.listen(PORT, () => {
  console.log(`正在運行在 ${PORT}`);
});
```

<h1 class="stfont" id="如有設置-auth-外的-routes-未有則跳過"><a class="markdownIt-Anchor" href="#如有設置-auth-外的-routes-未有則跳過"></a>如有設置 auth 外的 routes ，未有則跳過</h1>

<p>&nbsp;</p>

### 9\. 用 JWT middleware 保護其他 Routes

步驟 5 寫好的 authenticateToken 可以直接套用在任何需要登入的路由上，不需要再另外安裝 Passport。例如課程相關的 API：

```js
const authenticateToken = require("./middleware/auth");
const courseRoute = require("./routes").course;

app.use(
  "/api/course",
  authenticateToken, // JWT 是無狀態的認證方式，不需要 session 來保存登入狀態
  courseRoute // 通過認證才會進到這個 Routes 裡面，並且可以從 req.user 取得 _id 與 email
);
```

在 courseRoute 裡就能用 `req.user._id` 找出目前登入的是誰，例如只讓講師新增課程：

```js
const { User } = require("../models");

router.post("/", async (req, res) => {
  const user = await User.findById(req.user._id);
  if (!user?.isInstructor()) {
    return res.status(403).json({ error: "只有講師才能新增課程" });
  }
  // ...建立課程
});
```

<p class="centerP"><strong>恭喜完成後端部分的設定!</strong></p>

* * *

## 前端 React 部分

<p>&nbsp;</p>

### 1\. 創建 React 應用

Create React App 已經停止維護，React 官方改為推薦 Vite 這類建置工具。在 server.js 所在的資料夾打開終端，運行以下指令建立 client 資料夾：

```bash
npm create vite@latest client -- --template react
cd client
npm install
npm run dev
```

看到 `http://localhost:5173` 就代表前端成功跑起來了

### 2\. 刪除不必要的文件

在 client 資料夾中，刪除範本附帶的 `src/App.css`、`src/index.css`、`src/assets/`，主要會用到的只有：

-   src/App.jsx
-   src/main.jsx（記得把裡面 `import "./index.css"` 這行刪掉）
-   index.html（Vite 的 index.html 在 client 根目錄，不在 public 裡）

### 3\. 安裝 React Router

在 client 資料夾中安裝 react-router，以便處理前端路由（v7 起 react-router-dom 已合併進 react-router，直接裝這個就好）

```bash
cd client
npm i react-router
```

### 4\. 創建 React 組件

在 src 資料夾中創建一個 components 資料夾，並在其中建立 home-component.jsx 和 Layout.jsx 文件（Vite 中含有 JSX 的檔案要用 `.jsx` 副檔名）

-   [home-component.js](https://cdn.jsdelivr.net/gh/1410822048/My-storehouse@main/home-component.js)
-   [Layout.js](https://cdn.jsdelivr.net/gh/1410822048/My-storehouse@main/Layout.js)

範例檔中如果是 `from "react-router-dom"`，改成 `from "react-router"` 即可

### 5\. 配置路由

在 App.jsx 中導入 react-router 並配置路由

```JSX
import { BrowserRouter, Routes, Route } from "react-router";
import Layout from "./components/Layout";
import Home from "./components/home-component";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Home />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
```

### 6\. 引入 Bootstrap

用 npm 安裝 Bootstrap，版本會記錄在 package.json 裡，不需要手動維護 CDN 網址

```bash
npm i bootstrap
```

在 src/main.jsx 最上方引入 Bootstrap 的 CSS 和 JavaScript

```js
import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap/dist/js/bootstrap.bundle.min.js";
```

### 7\. 安裝 Axios 並建立服務

在 client 資料夾中安裝 axios，並建立一個 services 資料夾，用於處理與後端的 API 通信

```bash
cd client
npm i axios
```

在 services 資料夾中建立 auth.service.js 文件，並根據後端的 API 路由設置相應的請求方法

```js
import axios from "axios";

// 部署時在 client/.env 設定 VITE_API_URL，開發時預設連本機後端
const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:8080/api/user";

class AuthService {
  login(email, password) {
    // 登入用
    return axios.post(API_URL + "/login", { email, password });
  }
  logout() {
    // 登出用
    localStorage.removeItem("user");
  }
  register(username, email, password, role) {
    // 註冊用
    return axios.post(API_URL + "/register", {
      username,
      email,
      password,
      role,
    });
  }
  getCurrentUser() {
    // 取得當前使用者 { msg, token, user }，未登入時為 null
    return JSON.parse(localStorage.getItem("user"));
  }
  editCurrentUserProfile(_id, updatedData) {
    // 更新使用者資訊
    const token = this.getCurrentUser()?.token;
    return axios.patch(`${API_URL}/${_id}`, updatedData, {
      headers: { Authorization: `Bearer ${token}` }, // 對應後端 middleware 的 Bearer 格式
    });
  }
}

const authServiceInstance = new AuthService();
export default authServiceInstance;
```

> 💡 token 存在 localStorage 寫法最簡單，但如果網站有 XSS 漏洞，惡意程式就能讀到 token。正式上線的專案可以改用後端設定 httpOnly cookie 來存放。

<div class="pagination"><a href="/2024/08/24/MERN/" class="page-link">1</a> <a href="/2024/08/24/MERNP2/" class="page-link current">2</a> <a href="/2024/08/24/MERNP3/" class="page-link">3</a></div>

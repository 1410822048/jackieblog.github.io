---
title: "MERN 專案STEP"
date: "2024-08-24"
hidden: true
---

### 8\. 創建 React 組件

在 components 資料夾中，創建以下文件：

-   register-component.jsx
-   login-component.jsx
-   profile-component.jsx
-   nav-component.jsx

你可以從以下連結獲取這些組件的範例程式碼（記得改成 `.jsx` 副檔名，`react-router-dom` 改成 `react-router`）：

-   [register-component.js](https://cdn.jsdelivr.net/gh/1410822048/My-storehouse@main/register-component.js)
-   [login-component.js](https://cdn.jsdelivr.net/gh/1410822048/My-storehouse@main/login-component.js)
-   [profile-component.js](https://cdn.jsdelivr.net/gh/1410822048/My-storehouse@main/profile-component.js)
-   [nav-component.js](https://cdn.jsdelivr.net/gh/1410822048/My-storehouse@main/nav-component.js)

### 9\. 將組件導入 App.jsx

在 App.jsx 中導入這些組件，並設置相應的路由

```JSX
import { BrowserRouter, Routes, Route } from "react-router";
import Layout from "./components/Layout";
import Home from "./components/home-component";
import Register from "./components/register-component";
import Login from "./components/login-component";
import Profile from "./components/profile-component";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="register" element={<Register />} />
          <Route path="login" element={<Login />} />
          <Route path="profile" element={<Profile />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
```

* * *

# 建立前後端橋樑

<p>&nbsp;</p>

### 10\. 在 register-component.jsx 中設置註冊功能

導入 auth.service，並設置基本的註冊功能。用 `<form>` 包起來，按 Enter 也能送出，瀏覽器也會幫忙檢查 `required` 和 email 格式

```JSX
import { useState } from "react";
import { useNavigate } from "react-router";
import AuthService from "../services/auth.service";

const RegisterComponent = () => {
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("Student"); // 預設值要和第一個選項一致，否則沒動過選單會送出空字串
  const [message, setMessage] = useState("");

  const handleRegister = async (e) => {
    e.preventDefault(); // 阻止表單送出時整頁重新整理
    try {
      await AuthService.register(username, email, password, role);
      navigate("/login"); // 註冊成功後跳轉到登入頁面
    } catch (e) {
      setMessage(e.response?.data?.error ?? "註冊失敗，請稍後再試"); // 顯示後端回傳的錯誤訊息
    }
  };

  return (
    <form onSubmit={handleRegister}>
      {message && <div className="alert alert-danger">{message}</div>}
      <input type="text" value={username} onChange={(e) => setUsername(e.target.value)} placeholder="用戶名" required />
      <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="電子信箱" required />
      <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="密碼" required />
      <select value={role} onChange={(e) => setRole(e.target.value)}>
        <option value="Student">學生</option>
        <option value="Instructor">教師</option>
      </select>
      <button type="submit">註冊</button>
    </form>
  );
};

export default RegisterComponent;
```

### 11\. 在 login-component.jsx 中設置登入功能

設置基本的登入功能，登入成功後要更新全站共用的登入狀態，所以 setCurrentUser 由 App.jsx 傳進來（步驟 13）

```JSX
import { useState } from "react";
import { useNavigate } from "react-router";
import AuthService from "../services/auth.service";

const LoginComponent = ({ setCurrentUser }) => {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const response = await AuthService.login(email, password);
      localStorage.setItem("user", JSON.stringify(response.data)); // { msg, token, user }
      setCurrentUser(response.data);
      navigate("/profile"); // 登入成功後跳轉到個人資料頁面
    } catch (e) {
      setMessage(e.response?.data?.error ?? "登入失敗，請稍後再試");
    }
  };

  return (
    <form onSubmit={handleLogin}>
      {message && <div className="alert alert-danger">{message}</div>}
      <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="電子信箱" required />
      <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="密碼" required />
      <button type="submit">登入</button>
    </form>
  );
};

export default LoginComponent;
```

### 12\. 在 profile-component.jsx 中設置個人資料功能

顯示目前登入者的資料，並透過 editCurrentUserProfile 修改用戶名稱

```JSX
import { useState } from "react";
import AuthService from "../services/auth.service";

const ProfileComponent = ({ currentUser, setCurrentUser }) => {
  const [username, setUsername] = useState(currentUser?.user.username ?? "");
  const [message, setMessage] = useState("");

  if (!currentUser) {
    return <p>請先登入才能查看個人資料。</p>;
  }
  const { user } = currentUser;

  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      const response = await AuthService.editCurrentUserProfile(user._id, { username });
      const updated = { ...currentUser, user: response.data.user };
      localStorage.setItem("user", JSON.stringify(updated)); // 同步更新 localStorage
      setCurrentUser(updated);
      setMessage("資料已更新");
    } catch (e) {
      if (e.response?.status === 401) {
        // token 過期（後端設定 7 天），請使用者重新登入
        AuthService.logout();
        setCurrentUser(null);
        return;
      }
      setMessage(e.response?.data?.error ?? "更新失敗");
    }
  };

  return (
    <div>
      <h2>{user.username}</h2>
      <p>電子信箱：{user.email}</p>
      <p>身份：{user.role === "Instructor" ? "教師" : "學生"}</p>
      <form onSubmit={handleUpdate}>
        {message && <div className="alert alert-info">{message}</div>}
        <input type="text" value={username} onChange={(e) => setUsername(e.target.value)} required />
        <button type="submit">修改用戶名稱</button>
      </form>
    </div>
  );
};

export default ProfileComponent;
```

### 13\. 在 App.jsx 統一管理 currentUser

登入狀態好幾個組件都會用到，所以放在共同的父層 App.jsx，再用 props 傳下去

```JSX
import { useState } from "react";
import { BrowserRouter, Routes, Route } from "react-router";
import AuthService from "./services/auth.service";
// ...其他組件的 import 同步驟 9

function App() {
  const [currentUser, setCurrentUser] = useState(AuthService.getCurrentUser());

  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/"
          element={
            <Layout currentUser={currentUser} setCurrentUser={setCurrentUser} />
          }
        >
          <Route index element={<Home />} />
          <Route path="register" element={<Register />} />
          <Route
            path="login"
            element={<Login setCurrentUser={setCurrentUser} />}
          />
          <Route
            path="profile"
            element={
              <Profile
                currentUser={currentUser}
                setCurrentUser={setCurrentUser}
              />
            }
          />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
```

### 14\. 將 currentUser 傳遞給子組件

在 Layout.jsx 中接收 currentUser 和 setCurrentUser，再傳給導覽列

```JSX
import { Outlet } from "react-router";
import Nav from "./nav-component";

const Layout = ({ currentUser, setCurrentUser }) => {
  return (
    <div>
      <Nav currentUser={currentUser} setCurrentUser={setCurrentUser} />
      <main>
        <Outlet />
      </main>
    </div>
  );
};

export default Layout;
```

在 nav-component.jsx 中依照 currentUser 切換顯示「登入／註冊」或「個人資料／登出」，登出時記得同時清掉 localStorage 和狀態：

```JSX
const handleLogout = () => {
  AuthService.logout();
  setCurrentUser(null);
  navigate("/");
};
```

<p>&nbsp;<br>&nbsp;</p>

<p class="centerP"><strong>恭喜完成全部設定</strong></p>

<p>&nbsp;<br>&nbsp;</p>

<div class="pagination"><a href="/2024/08/24/MERN/" class="page-link">1</a> <a href="/2024/08/24/MERNP2/" class="page-link">2</a> <a href="/2024/08/24/MERNP3/" class="page-link current">3</a></div>

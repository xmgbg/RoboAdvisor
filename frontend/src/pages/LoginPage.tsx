import * as React from "react";
import { Eye, EyeOff } from "lucide-react";
import { useNavigate } from "react-router-dom";

import archiveRobot from "@/assets/login/archive-robot.webp";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { useAuthStore } from "@/stores/authStore";
import styles from "./LoginPage.module.css";

export function LoginPage() {
  const navigate = useNavigate();
  const { login, isLoading } = useAuthStore();
  const [showPassword, setShowPassword] = React.useState(false);
  const [remember, setRemember] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (useAuthStore.getState().isLoading) return;

    setError(null);
    const fields = new FormData(event.currentTarget);
    const username = String(fields.get("username") ?? "").trim();
    const password = String(fields.get("password") ?? "").trim();
    if (!username || !password) {
      setError("请输入用户名和密码。");
      return;
    }
    try {
      await login(username, password);
      navigate("/chat");
    } catch (err) {
      setError((err as Error).message || "登录失败，请稍后重试。");
    }
  };

  return (
    <main className={styles.page}>
      <div className={styles.hero}>
        <img className={styles.artwork} src={archiveRobot} width={748} height={800} alt="" />
        <div className={styles.brand}>
          <span className={styles.brandLogo}>
            <img src={`${import.meta.env.BASE_URL}robo-advisor-logo.png`} width={32} height={32} alt="" />
          </span>
          智机顾问
        </div>
        <p className={styles.slogan}>你来问 我来翻</p>
      </div>
      <div className={styles.panel}>
        <h1 className={styles.title}>登录工作台</h1>
        <form className={styles.form} onSubmit={handleSubmit}>
          <div className={styles.field}>
            <label htmlFor="login-username">用户名</label>
            <Input
              id="login-username"
              name="username"
              placeholder="请输入用户名"
              className={styles.input}
              autoComplete="username"
            />
          </div>
          <div className={styles.field}>
            <label htmlFor="login-password">密码</label>
            <div className={styles.password}>
              <Input
                id="login-password"
                name="password"
                type={showPassword ? "text" : "password"}
                placeholder="请输入密码"
                className={styles.input}
                autoComplete="current-password"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className={styles.passwordToggle}
                aria-label={showPassword ? "隐藏密码" : "显示密码"}
                aria-controls="login-password"
              >
                {showPassword ? <EyeOff className="h-4 w-4" aria-hidden /> : <Eye className="h-4 w-4" aria-hidden />}
              </button>
            </div>
          </div>
          <div className={styles.remember}>
            <Checkbox id="login-remember" className={styles.checkbox} checked={remember} onCheckedChange={(value) => setRemember(value === true)} />
            <label htmlFor="login-remember">记住我</label>
          </div>
          {error ? <p className={styles.error} role="alert">{error}</p> : null}
          <Button type="submit" className={styles.submit} disabled={isLoading}>
            {isLoading ? "正在登录..." : "登录"}
          </Button>
        </form>
      </div>
    </main>
  );
}

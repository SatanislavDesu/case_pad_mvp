"use client";

import { useState } from "react";
import { useRouter } from "next/navigation"; // Импортируем useRouter

export default function AdminLogin() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [status, setStatus] = useState("");
    const [isRegistering, setIsRegistering] = useState(true);  // Флаг для переключения между регистрацией и логином
    const router = useRouter(); // Инициализируем useRouter

    // Функция для отправки данных (регистрация или логин)
    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        setStatus("Processing...");

        // В зависимости от флага, отправляем запрос на регистрацию или логин
        const url = isRegistering
            ? "/api/auth/admin/register"
            : "/api/auth/admin/login";  // Используем правильный URL для метода

        try {
            const res = await fetch(url, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, password }),
            });

            const data = await res.json();

            if (res.ok) {
                setStatus("Success! You are now logged in.");
                // Редиректим пользователя на админскую панель после успешного логина
                router.push("/admin/dashboard");
            } else {
                setStatus(data.error || "An error occurred.");
            }
        } catch (error) {
            setStatus("An error occurred. Please try again.");
            console.error(error);
        }
    }

    // Функция для переключения между регистрацией и логином
    function toggleForm() {
        setIsRegistering(!isRegistering);
    }

    return (
        <div className="min-h-screen flex items-center justify-center p-6">
            <form onSubmit={handleSubmit} className="flex flex-col gap-4 max-w-sm">
                <h1 className="text-2xl font-semibold text-center">
                    {isRegistering ? "Register Admin" : "Admin Login"}
                </h1>
                <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Email"
                    required
                    className="p-2 border rounded"
                />
                <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Password"
                    required
                    className="p-2 border rounded"
                />
                <button type="submit" className="px-4 py-2 rounded border bg-blue-500 text-white">
                    {isRegistering ? "Register" : "Login"}
                </button>
                <div>{status}</div>
                <button type="button" onClick={toggleForm} className="text-sm text-blue-500">
                    {isRegistering ? "Already have an account? Login" : "Don't have an account? Register"}
                </button>
            </form>
        </div>
    );
}

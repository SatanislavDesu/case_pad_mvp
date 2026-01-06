"use client";

import { useRouter } from "next/navigation";

export default function LogoutButton() {
    const router = useRouter();

    const handleLogout = async () => {
        // Удаляем сессию
        const res = await fetch("/api/auth/admin/logout", { method: "POST" });

        if (res.ok) {
            router.push("/admin/login");
        } else {
            alert("Failed to logout");
        }
    };

    return (
        <button onClick={handleLogout} className="px-4 py-2 bg-red-500 text-white rounded">
            Logout
        </button>
    );
}

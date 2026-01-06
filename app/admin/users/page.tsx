"use client";

import { useEffect, useState } from "react";

interface User {
    id: string;
    wallet: string;
    role: "ADMIN" | "SUPPORT"; // Типизируем роль
}

export default function AdminUsers() {
    const [users, setUsers] = useState<User[]>([]);
    const [status, setStatus] = useState("");

    useEffect(() => {
        const fetchUsers = async () => {
            try {
                const res = await fetch("/api/auth/admin/users");
                console.log("API response:", res);  // Логируем API ответ

                if (!res.ok) {
                    setStatus("Failed to load users.");
                    console.error("Failed to fetch users:", res.status); // Логируем статус ошибки
                    return;
                }

                const data = await res.json();
                console.log("Fetched data:", data);

                if (data.ok) {
                    setUsers(data.users);
                } else {
                    setStatus("Failed to load users.");
                }
            } catch (error) {
                console.error("Error fetching users:", error);  // Логируем ошибки
                setStatus("Failed to load users.");
            }
        };

        fetchUsers();
    }, []);

    return (
        <div className="min-h-screen p-6">
            <h1 className="text-2xl font-semibold">Users List</h1>
            {status && <div>{status}</div>}
            <table className="mt-4 w-full border-collapse">
                <thead>
                    <tr>
                        <th className="border p-2">Wallet</th>
                        <th className="border p-2">Role</th>
                        <th className="border p-2">Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {users.map((user) => (
                        <tr key={user.id}>
                            <td className="border p-2">{user.wallet}</td>
                            <td className="border p-2">{user.role}</td>
                            <td className="border p-2">
                                <button
                                    onClick={() => handleChangeRole(user.id)}
                                    className="px-2 py-1 bg-blue-500 text-white rounded"
                                >
                                    Change Role
                                </button>
                                <button
                                    onClick={() => handleDelete(user.id)}
                                    className="px-2 py-1 bg-red-500 text-white rounded ml-2"
                                >
                                    Delete
                                </button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );

    async function handleChangeRole(userId: string) {
        const newRole = prompt("Enter new role (ADMIN or SUPPORT):");
        if (!newRole || !["ADMIN", "SUPPORT"].includes(newRole)) return;

        const res = await fetch("/api/admin/updateRole", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ userId, role: newRole }),
        });

        const data = await res.json();
        if (data.ok) {
            alert("Role updated successfully");
        } else {
            alert("Failed to update role");
        }
    }

    async function handleDelete(userId: string) {
        const confirmDelete = window.confirm("Are you sure you want to delete this user?");
        if (!confirmDelete) return;

        const res = await fetch("/api/admin/deleteUser", {
            method: "DELETE",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ userId }),
        });

        const data = await res.json();
        if (data.ok) {
            alert("User deleted successfully");
            setUsers(users.filter((user) => user.id !== userId)); // Обновляем список пользователей
        } else {
            alert("Failed to delete user");
        }
    }
}

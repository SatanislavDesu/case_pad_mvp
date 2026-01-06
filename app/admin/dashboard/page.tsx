import LogoutButton from "../../components/LogoutButton";  // Изменён относительный путь


export default async function AdminDashboardPage() {
    // Логика для получения админа, как раньше
    // ...

    return (
        <main className="min-h-screen p-6">
            <h1 className="text-2xl font-semibold">Admin Dashboard</h1>
            <div className="mt-4 space-y-2">
                <div>
                    Logged in as: <span className="font-mono">{admin.email}</span>
                </div>
                <div>
                    Role: <b>{admin.role}</b>
                </div>
                <LogoutButton /> {/* Добавляем кнопку для выхода */}
            </div>
        </main>
    );
}

import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma"; // подключаем prisma

// Типизация для User с ролью
interface User {
    id: string;
    wallet: string;
    role: "ADMIN" | "SUPPORT"; // Типизируем роль
}

export async function GET() {
    try {
        console.log("Fetching users..."); // Логируем получение запроса

        const users: User[] = await prisma.user.findMany({
            select: {
                id: true,
                wallet: true,
                role: true,
            },
        });

        console.log("Users fetched:", users); // Логируем полученных пользователей

        return NextResponse.json({ ok: true, users });
    } catch (error) {
        console.error("Error fetching users:", error); // Логируем ошибку
        return NextResponse.json({ ok: false, error: "Failed to fetch users" });
    }
}

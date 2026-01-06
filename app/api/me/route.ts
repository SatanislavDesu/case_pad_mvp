import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { cookies } from "next/headers";

// Типизация для User с ролью
interface User {
    id: string;
    wallet: string;
    role: "ADMIN" | "SUPPORT"; // Типизируем роль
}

// Типизация для Session
interface Session {
    user: User;
    expiresAt: Date;
}

export async function GET() {
    const cookieStore = await cookies();
    const token = cookieStore.get("casepad_session")?.value;

    if (!token) {
        return NextResponse.json({ ok: false, user: null });
    }

    // Используем типизацию сессии для правильного указания данных
    const session = await prisma.session.findUnique({
        where: { token },
        include: { user: true }, // Получаем информацию о пользователе
    }) as Session | null; // Явно указываем тип для session

    // Если сессия не найдена или истекла
    if (!session || session.expiresAt.getTime() < Date.now()) {
        return NextResponse.json({ ok: false, user: null });
    }

    // Возвращаем данные с ролью
    return NextResponse.json({
        ok: true,
        user: {
            id: session.user.id,
            wallet: session.user.wallet,
            role: session.user.role,  // Теперь TypeScript знает, что у пользователя есть роль
        },
    });
}

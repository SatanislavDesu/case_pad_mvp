import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// Типизация для роли
type AdminRole = "ADMIN" | "SUPPORT";

export async function POST(req: Request) {
    const { userId, role }: { userId: string, role: AdminRole } = await req.json();

    if (!userId || !role) {
        return NextResponse.json({ ok: false, error: "UserId and role are required" }, { status: 400 });
    }

    try {
        const user = await prisma.user.update({
            where: { id: userId },
            data: { role }, // Обновляем роль
        });

        return NextResponse.json({ ok: true, user });
    } catch (error) {
        console.error(error);
        return NextResponse.json({ ok: false, error: "Failed to update role" });
    }
}

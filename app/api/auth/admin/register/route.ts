import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { cookies } from "next/headers";
import crypto from "crypto";
import { hashPassword } from "@/lib/auth"; // у тебя уже есть

export async function POST(req: Request) {
    const { email, password } = await req.json();

    if (!email || !password) {
        return NextResponse.json(
            { ok: false, error: "Email and password are required" },
            { status: 400 }
        );
    }

    const exists = await prisma.adminUser.findUnique({ where: { email } });
    if (exists) {
        return NextResponse.json(
            { ok: false, error: "Admin already exists." },
            { status: 400 }
        );
    }

    const passwordHash = await hashPassword(password);

    const admin = await prisma.adminUser.create({
        data: { email, passwordHash, role: "ADMIN" },
    });

    // сразу создаём админ-сессию
    const token = `${Date.now()}-${crypto.randomUUID()}`;
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

    await prisma.adminSession.create({
        data: { token, adminUserId: admin.id, expiresAt },
    });

    const cookieStore = await cookies();
    cookieStore.set("casepad_admin_session", token, {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        path: "/",
        expires: expiresAt,
    });

    return NextResponse.json({
        ok: true,
        admin: { id: admin.id, email: admin.email, role: admin.role },
    });
}

import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { cookies } from "next/headers";
import crypto from "crypto";
import { verifyPassword } from "@/lib/auth"; // у тебя уже есть

export async function POST(req: Request) {
    const { email, password } = await req.json();

    if (!email || !password) {
        return NextResponse.json(
            { ok: false, error: "Email and password are required" },
            { status: 400 }
        );
    }

    const admin = await prisma.adminUser.findUnique({ where: { email } });

    if (!admin) {
        return NextResponse.json(
            { ok: false, error: "Invalid email or password" },
            { status: 401 }
        );
    }

    const valid = await verifyPassword(admin.passwordHash, password);
    if (!valid) {
        return NextResponse.json(
            { ok: false, error: "Invalid email or password" },
            { status: 401 }
        );
    }

    const token = `${Date.now()}-${crypto.randomUUID()}`;
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 дней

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

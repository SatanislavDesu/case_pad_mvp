import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { recoverMessageAddress } from "viem";

function makeToken() {
    return `${Date.now()}-${Math.random().toString(16).slice(2)}-${Math.random()
        .toString(16)
        .slice(2)}`;
}

export async function POST(req: Request) {
    const body = (await req.json()) as {
        wallet?: string;
        nonce?: string;
        signature?: `0x${string}`;
    };

    if (!body.wallet || !body.nonce || !body.signature) {
        return NextResponse.json(
            { ok: false, error: "wallet, nonce, signature are required" },
            { status: 400 }
        );
    }

    const wallet = body.wallet.toLowerCase();

    const session = await prisma.session.findUnique({
        where: { nonce: body.nonce },
        include: { user: true },
    });

    if (!session) {
        return NextResponse.json({ ok: false, error: "nonce not found" }, { status: 400 });
    }

    if (session.expiresAt.getTime() < Date.now()) {
        return NextResponse.json({ ok: false, error: "nonce expired" }, { status: 400 });
    }

    // Это сообщение мы будем подписывать на клиенте (важно: должно совпасть 1-в-1)
    const message = `CasePad login\nWallet: ${wallet}\nNonce: ${body.nonce}`;

    const recovered = await recoverMessageAddress({
        message,
        signature: body.signature,
    });

    if (recovered.toLowerCase() !== wallet) {
        return NextResponse.json({ ok: false, error: "signature invalid" }, { status: 401 });
    }

    // Всё ок: выдаём нормальный token, который будет храниться в cookie
    const token = makeToken();
    const newExpiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 дней

    await prisma.session.update({
        where: { id: session.id },
        data: {
            token,
            expiresAt: newExpiresAt,
        },
    });

    const res = NextResponse.json({ ok: true });

    res.cookies.set("casepad_session", token, {
        httpOnly: true,
        sameSite: "lax",
        secure: false, // в проде будет true (https)
        path: "/",
        expires: newExpiresAt,
    });

    return res;
}

import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

function makeNonce() {
    // достаточно для одноразового кода
    return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

export async function POST(req: Request) {
    const { wallet } = (await req.json()) as { wallet?: string };

    if (!wallet) {
        return NextResponse.json({ ok: false, error: "wallet is required" }, { status: 400 });
    }

    const normalizedWallet = wallet.toLowerCase();

    const user = await prisma.user.upsert({
        where: { wallet: normalizedWallet },
        update: {},
        create: { wallet: normalizedWallet },
    });

    const nonce = makeNonce();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 минут

    // Создаём "черновую" сессию с nonce (token добавим после verify)
    // token временно ставим тоже nonce — потом заменим
    const session = await prisma.session.create({
        data: {
            userId: user.id,
            nonce,
            token: nonce,
            expiresAt,
        },
    });

    return NextResponse.json({ ok: true, nonce, sessionId: session.id });
}

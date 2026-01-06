import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
    const wallet = "0x0000000000000000000000000000000000000001";

    const user = await prisma.user.upsert({
        where: { wallet },
        update: {},
        create: { wallet },
    });

    return NextResponse.json({ ok: true, user });
}

"use client";

import { useAccount, useConnect, useDisconnect, useSignMessage } from "wagmi";
import { useState } from "react";

export function ConnectWallet() {
    const { address, isConnected } = useAccount();
    const {
        connect,
        connectors,
        isPending: isConnecting,
        error: connectError,
    } = useConnect();
    const { disconnect } = useDisconnect();
    const { signMessageAsync } = useSignMessage();

    const [status, setStatus] = useState<string>("");

    const injectedConnector = connectors[0];

    async function safeJson(resp: Response) {
        const text = await resp.text();
        try {
            return text ? JSON.parse(text) : {};
        } catch {
            return { raw: text };
        }
    }

    async function whoAmI() {
        setStatus("Checking /api/me...");
        const r = await fetch("/api/me");
        const d = await safeJson(r);

        if (!r.ok) {
            setStatus(`ME error: ${d.error || d.raw || "unknown"}`);
            return;
        }

        setStatus(`ME: ${d.user?.wallet ?? "not logged in"}`);
    }

    async function login() {
        if (!address) return;

        setStatus("Requesting nonce...");

        const nonceResp = await fetch("/api/auth/nonce", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ wallet: address }),
        });

        const nonceData = await safeJson(nonceResp);
        if (!nonceResp.ok || !nonceData.ok) {
            setStatus(`Nonce error: ${nonceData.error || nonceData.raw || "unknown"}`);
            return;
        }

        const walletLower = address.toLowerCase();
        const message = `CasePad login\nWallet: ${walletLower}\nNonce: ${nonceData.nonce}`;

        setStatus("Signing message in MetaMask...");
        const signature = await signMessageAsync({ message });

        setStatus("Verifying signature...");

        const verifyResp = await fetch("/api/auth/verify", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                wallet: address,
                nonce: nonceData.nonce,
                signature,
            }),
        });

        const verifyData = await safeJson(verifyResp);
        if (!verifyResp.ok || !verifyData.ok) {
            setStatus(`Verify error: ${verifyData.error || verifyData.raw || "unknown"}`);
            return;
        }

        setStatus("Logged in ✅ (cookie set)");
    }

    if (!isConnected) {
        return (
            <div className="flex flex-col gap-2">
                <button
                    onClick={() => connect({ connector: injectedConnector })}
                    className="px-4 py-2 rounded border"
                    disabled={isConnecting}
                >
                    {isConnecting ? "Connecting..." : "Connect MetaMask"}
                </button>

                {connectError && (
                    <div className="text-sm text-red-600">{connectError.message}</div>
                )}
            </div>
        );
    }

    return (
        <div className="flex flex-col gap-2">
            <div className="text-sm">
                Connected: <span className="font-mono">{address}</span>
            </div>

            <div className="flex gap-2 flex-wrap">
                <button onClick={login} className="px-4 py-2 rounded border">
                    Connect & Sign (Login)
                </button>

                <button onClick={whoAmI} className="px-4 py-2 rounded border">
                    Who am I?
                </button>
                <button
                    onClick={async () => {
                        await fetch("/api/auth/logout", { method: "POST" });
                        setStatus("Logged out ✅");
                    }}
                    className="px-4 py-2 rounded border"
                >
                    Logout
                </button>


                <button onClick={() => disconnect()} className="px-4 py-2 rounded border">
                    Disconnect
                </button>
            </div>

            {status && <div className="text-sm">{status}</div>}
        </div>
    );
}

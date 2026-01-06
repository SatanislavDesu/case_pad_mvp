import { ConnectWallet } from "./components/ConnectWallet";
import { ClientOnly } from "./components/ClientOnly";

export default function Home() {
  return (
    <main className="min-h-screen flex items-center justify-center p-6">
      <div className="flex flex-col gap-4 items-center">
        <h1 className="text-2xl font-semibold">CasePad</h1>

        <ClientOnly>
          <ConnectWallet />
        </ClientOnly>
      </div>
    </main>
  );
}

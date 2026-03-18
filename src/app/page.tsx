import { EmailEditor } from "@/components/email-editor";

export default function Home() {
  return (
    <main className="min-h-screen bg-black flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-7xl">
        <EmailEditor />
      </div>
    </main>
  );
}

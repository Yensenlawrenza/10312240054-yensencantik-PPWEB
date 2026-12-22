import { useState } from "react";
import type { FormEvent } from "react";
import { api } from "./api";

interface Message {
  role: "user" | "ai";
  text: string;
}

export default function AiChat() {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "ai",
      text: "Halo! Ada yang bisa saya bantu seputar manajemen inventaris?",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSend(e: FormEvent) {
    e.preventDefault();
    const pertanyaan = input.trim();
    if (!pertanyaan || loading) return;

    setMessages((prev) => [...prev, { role: "user", text: pertanyaan }]);
    setInput("");
    setLoading(true);

    try {
      const res = await api.chatAi(pertanyaan);
      setMessages((prev) => [...prev, { role: "ai", text: res.jawaban }]);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Gagal menghubungi AI";
      setMessages((prev) => [
        ...prev,
        { role: "ai", text: `Maaf, terjadi kesalahan: ${msg}` },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="card">
      <h2>Asisten AI Inventaris</h2>
      <div
        style={{
          maxHeight: 260,
          overflowY: "auto",
          display: "flex",
          flexDirection: "column",
          gap: 8,
          marginBottom: 12,
          padding: 10,
          border: "1px solid #e2e8f0",
          borderRadius: 8,
          background: "#f8fafc",
        }}
      >
        {messages.map((m, i) => (
          <div
            key={i}
            style={{
              alignSelf: m.role === "user" ? "flex-end" : "flex-start",
              background: m.role === "user" ? "#2563eb" : "#ffffff",
              color: m.role === "user" ? "#ffffff" : "#0f172a",
              border: m.role === "ai" ? "1px solid #e2e8f0" : "none",
              padding: "8px 12px",
              borderRadius: 8,
              maxWidth: "85%",
              whiteSpace: "pre-wrap",
              lineHeight: 1.4,
            }}
          >
            {m.text}
          </div>
        ))}
        {loading && (
          <div style={{ alignSelf: "flex-start", color: "#64748b" }}>
            <em>AI sedang mengetik...</em>
          </div>
        )}
      </div>

      <form className="row" onSubmit={handleSend}>
        <input
          placeholder="Tanya sesuatu seputar inventaris..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          disabled={loading}
          style={{ flex: 1 }}
        />
        <button type="submit" disabled={loading || !input.trim()}>
          {loading ? "Mengirim..." : "Kirim"}
        </button>
      </form>
    </section>
  );
}
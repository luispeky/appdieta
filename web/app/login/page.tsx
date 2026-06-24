"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Leaf, Mail, Lock, User, Loader2 } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const url = mode === "login" ? "/api/auth/login" : "/api/auth/register";
      const body = mode === "login" ? { email, password } : { name, email, password };
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Algo deu errado.");
        return;
      }
      router.push(mode === "register" ? "/perfil" : "/");
      router.refresh();
    } catch {
      setError("Erro de conexão. Tente novamente.");
    } finally {
      setLoading(false);
    }
  }

  function fillDemo() {
    setMode("login");
    setEmail("demo@nutriomni.com");
    setPassword("demo123");
  }

  return (
    <div className="flex min-h-screen flex-col bg-gradient-to-br from-brand-700 via-brand-800 to-brand-900 lg:flex-row">
      {/* Lado esquerdo — marketing */}
      <div className="hidden flex-1 flex-col justify-between p-12 text-white lg:flex">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/15">
            <Leaf size={24} />
          </div>
          <span className="text-2xl font-bold">NutriOmni</span>
        </div>
        <div className="max-w-md">
          <h1 className="text-4xl font-bold leading-tight">
            Sua dieta, finalmente organizada.
          </h1>
          <p className="mt-4 text-lg text-brand-100">
            Calcule suas metas calóricas, registre o que come, controle a água e acompanhe seu peso —
            tudo num só lugar, do seu jeito.
          </p>
          <ul className="mt-8 space-y-3 text-brand-50">
            {[
              "Metas de calorias e macros calculadas para você",
              "Diário alimentar com banco de alimentos brasileiro",
              "Gráfico de evolução de peso e IMC",
              "Controle de hidratação diário",
            ].map((t) => (
              <li key={t} className="flex items-center gap-3">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white/20 text-sm">
                  ✓
                </span>
                {t}
              </li>
            ))}
          </ul>
        </div>
        <p className="text-sm text-brand-200">© 2026 NutriOmni</p>
      </div>

      {/* Lado direito — formulário */}
      <div className="flex flex-1 items-center justify-center p-6">
        <div className="w-full max-w-md rounded-3xl bg-white p-8 shadow-2xl">
          <div className="mb-6 flex items-center gap-2 lg:hidden">
            <Leaf size={22} className="text-brand-600" />
            <span className="text-xl font-bold text-slate-800">NutriOmni</span>
          </div>

          <h2 className="text-2xl font-bold text-slate-800">
            {mode === "login" ? "Bem-vindo de volta" : "Crie sua conta"}
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            {mode === "login"
              ? "Entre para continuar acompanhando sua dieta."
              : "Leva menos de um minuto para começar."}
          </p>

          {/* Abas */}
          <div className="mt-6 grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1">
            {(["login", "register"] as const).map((m) => (
              <button
                key={m}
                onClick={() => {
                  setMode(m);
                  setError("");
                }}
                className={`rounded-lg py-2 text-sm font-semibold transition ${
                  mode === m ? "bg-white text-brand-700 shadow-sm" : "text-slate-500"
                }`}
              >
                {m === "login" ? "Entrar" : "Cadastrar"}
              </button>
            ))}
          </div>

          <form onSubmit={submit} className="mt-6 space-y-4">
            {mode === "register" && (
              <div>
                <label className="label">Nome</label>
                <div className="relative">
                  <User size={18} className="absolute left-3 top-3 text-slate-400" />
                  <input
                    className="input pl-10"
                    placeholder="Seu nome"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>
              </div>
            )}
            <div>
              <label className="label">E-mail</label>
              <div className="relative">
                <Mail size={18} className="absolute left-3 top-3 text-slate-400" />
                <input
                  type="email"
                  className="input pl-10"
                  placeholder="voce@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>
            <div>
              <label className="label">Senha</label>
              <div className="relative">
                <Lock size={18} className="absolute left-3 top-3 text-slate-400" />
                <input
                  type="password"
                  className="input pl-10"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
            </div>

            {error && (
              <div className="rounded-xl bg-rose-50 px-4 py-2.5 text-sm text-rose-600">{error}</div>
            )}

            <button type="submit" className="btn-primary w-full py-3" disabled={loading}>
              {loading && <Loader2 size={18} className="animate-spin" />}
              {mode === "login" ? "Entrar" : "Criar conta"}
            </button>
          </form>

          <button
            onClick={fillDemo}
            className="mt-4 w-full text-center text-sm text-slate-500 transition hover:text-brand-600"
          >
            Usar conta de demonstração →
          </button>
        </div>
      </div>
    </div>
  );
}

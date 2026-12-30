"use client";

import BlurFade from "../../../magicui/blur-fade";
import { ExternalLink } from "lucide-react";

function generateCodeVerifier() {
  return [...Array(80)]
    .map(() => Math.random().toString(36)[2])
    .join('');
}

const CLIENT_ID = process.env.NEXT_PUBLIC_MAL_CLIENT_ID;
const REDIRECT_URI = process.env.NEXT_PUBLIC_MAL_REDIRECT_URI || "";
const AUTH_URL = "https://myanimelist.net/v1/oauth2/authorize";
const STATE = "akira-mini-apps";
const codeVerifier = "a2j0jxp1qxnownj747efjuczpbn5qq9yjj556209oo0ab1uv1a715y9e080az22d4d1ed975iatxx7rv"; // Mismo que se usará en el servidor

export default function LoginAnimeList() {
  const loginWithMyAnimeList = () => {
    const authUrl = `${AUTH_URL}?response_type=code&client_id=${CLIENT_ID}&redirect_uri=${encodeURIComponent(
      REDIRECT_URI
    )}&state=${STATE}&code_challenge=${codeVerifier}&code_challenge_method=plain`;

    // Redirige al usuario
    window.location.href = authUrl;
  };

  return (
    <BlurFade
      delay={0}
      duration={0.50}
      inView
      className="w-full h-auto max-w-sm flex flex-col gap-4 p-4 sm:p-5 bg-white border border-black/10 rounded-2xl shadow-sm dark:bg-neutral-900 dark:border-white/10"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2">
            <h5 className="text-base font-semibold tracking-tight text-gray-900 md:text-lg dark:text-white">
              Conectar MyAnimeList
            </h5>
            <span className="inline-flex items-center px-1.5 py-0.5 rounded-md text-[10px] font-semibold tracking-wide bg-[#2E51A2]/10 text-[#2E51A2] dark:bg-[#2E51A2]/25 dark:text-sky-300 border border-[#2E51A2]/20">
              MAL
            </span>
          </div>
          <p className="text-xs text-neutral-500 dark:text-neutral-400 leading-relaxed">
            Vincula tu cuenta para mostrar tus estadísticas y tu lista de animes en tu perfil.
          </p>
        </div>
      </div>

      <button
        type="button"
        onClick={loginWithMyAnimeList}
        className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-[#2E51A2] hover:bg-[#244184] active:scale-[0.99] text-white text-sm font-medium shadow-sm transition-all"
      >
        <span>Iniciar sesión con MyAnimeList</span>
        <ExternalLink className="w-4 h-4 opacity-90" />
      </button>
    </BlurFade>
  );
}

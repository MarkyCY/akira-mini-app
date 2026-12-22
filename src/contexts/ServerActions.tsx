"use server";

import { createHmac } from "crypto";
import { headers } from "next/headers";

export const fetchUser = async (token: string) => {
  const API_URL = process.env.NEXT_PUBLIC_API_URL;

  try {
    const response = await fetch(`${API_URL}/users/me/`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Accept': 'application/json',
      },
    });
    if (!response.ok) {
      if (response.status === 401) {
        throw new Error('Credenciales incorrectas');
      } else {
        throw new Error('Error al obtener los datos');
      }
    }
    const data = await response.json();
    return data;
  } catch (error) {
    console.error(error);
    throw error;
  }
};

function extractUserIdFromJwt(token: string): string | null {
  try {
    const [, payload] = token.split(".");
    if (!payload) return null;
    const decoded = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    return decoded?.sub ? String(decoded.sub) : null;
  } catch {
    return null;
  }
}

export const getDevInitData = async (): Promise<string | null> => {
  if (process.env.NODE_ENV !== "development") {
    return null;
  }

  const botToken = process.env.BOT_TOKEN?.trim();
  if (!botToken) {
    return null;
  }

  const devUserId = Number(process.env.DEV_TELEGRAM_USER_ID || 873919300);
  const authDate = Math.floor(Date.now() / 1000).toString();
  const user = JSON.stringify({
    id: devUserId,
    first_name: "Dev",
    username: "dev_user",
  });

  const params: Record<string, string> = {
    auth_date: authDate,
    query_id: "dev_query_id",
    user,
  };

  const dataCheckString = Object.keys(params)
    .sort()
    .map((key) => `${key}=${params[key]}`)
    .join("\n");

  const secretKey = createHmac("sha256", "WebAppData").update(botToken).digest();
  const hash = createHmac("sha256", secretKey).update(dataCheckString).digest("hex");

  return new URLSearchParams({ ...params, hash }).toString();
};

export const login = async (initData: string) => {
  const API_URL = process.env.NEXT_PUBLIC_API_URL;
  try {
    const response = await fetch(`${API_URL}/token`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      body: JSON.stringify({ init_data: initData }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      return { success: false, message: errorData.detail || 'Error en la autenticación' };
    }

    const data = await response.json();
    const userId = extractUserIdFromJwt(data.access_token);
    if (!userId) {
      return { success: false, message: 'Token inválido recibido del servidor' };
    }

    return { success: true, accessToken: data.access_token as string, userId };
  } catch (error) {
    console.error('Error al iniciar sesión:', error);
    throw error;
  }
};

export const answerChatJoinRequest = async (
  queryId: string,
  result: "approve" | "decline" | "queue"
) => {
  const BOT_TOKEN = process.env.BOT_TOKEN!;
  const ADMIN_CHAT_ID = 873919300;

  try {
    // Obtener IP real
    const h = await headers();

    const ip =
      h.get("cf-connecting-ip") ||
      h.get("x-real-ip") ||
      h.get("x-forwarded-for")?.split(",")[0].trim() ||
      "Desconocida";

    // Consultar ip.guide
    let ipInfo: any = {};

    if (ip !== "Desconocida") {
      try {
        const res = await fetch(`https://ip.guide/${ip}`, {
          cache: "no-store",
        });

        ipInfo = await res.json();
      } catch (e) {
        ipInfo = {
          error: "No se pudo consultar ip.guide",
        };
      }
    }

    // Enviar mensaje al administrador
    await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        chat_id: ADMIN_CHAT_ID,
        parse_mode: "Markdown",
        text:
          "Datos del nuevo usuario:\n```json\n" +
          JSON.stringify(ipInfo, null, 2) +
          "\n```",
      }),
    });

    // Responder la solicitud
    const response = await fetch(
      `https://api.telegram.org/bot${BOT_TOKEN}/answerChatJoinRequestQuery`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: new URLSearchParams({
          chat_join_request_query_id: queryId,
          result,
        }),
      }
    );

    return await response.json();
  } catch (error) {
    console.error(error);
    throw error;
  }
};
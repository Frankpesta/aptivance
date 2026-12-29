"use client";
import { useState } from "react";

export type AuthReply = { status: string; role?: "admin" | "student" };
type Result = { ok: true; reply: AuthReply } | { ok: false; message: string };

export async function callAuth(path: string, body: object = {}): Promise<Result> {
  try {
    const res = await fetch(`/api/auth/${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = (await res.json()) as AuthReply & { message?: string };
    if (res.ok) return { ok: true, reply: data };
    return { ok: false, message: data.message ?? "Something went wrong. Try again." };
  } catch {
    return { ok: false, message: "You seem to be offline. Check your connection, then try again." };
  }
}

/** Runs one call at a time, and holds the message to show when it fails. */
export function useAuthCall() {
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);

  async function send(path: string, body?: object): Promise<AuthReply | null> {
    setBusy(true);
    setProblem(null);
    const result = await callAuth(path, body);
    if (result.ok) return result.reply; // Stays busy: the page is about to change
    setProblem(result.message);
    setBusy(false);
    return null;
  }

  return { busy, problem, send };
}

import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { readCmsData, ReadOnlyStorageError, writeCmsData } from "@/lib/cms-store";
import type { ContactMessage } from "@/types/cms";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: Request) {
  let fallbackEmail = "hello@mindsbehindmaking.com";

  try {
    const body = (await request.json().catch(() => ({}))) as {
      name?: unknown;
      email?: unknown;
      inquiryType?: unknown;
      company?: unknown;
      message?: unknown;
      website?: unknown;
    };

    // Silently accept and drop automated honeypot submissions
    if (typeof body.website === "string" && body.website.trim().length > 0) {
      return NextResponse.json({ ok: true });
    }

    const name = typeof body.name === "string" ? body.name.trim() : "";
    const email = typeof body.email === "string" ? body.email.trim() : "";
    const inquiryType =
      typeof body.inquiryType === "string" && body.inquiryType.trim()
        ? body.inquiryType.trim().slice(0, 60)
        : "General Inquiry";
    const company = typeof body.company === "string" ? body.company.trim().slice(0, 120) : "";
    const message = typeof body.message === "string" ? body.message.trim() : "";

    if (name.length < 2 || name.length > 100) {
      return NextResponse.json(
        { error: "Please enter your name (at least 2 characters)." },
        { status: 400 },
      );
    }

    if (!EMAIL_PATTERN.test(email) || email.length > 140) {
      return NextResponse.json(
        { error: "Please provide a valid email address." },
        { status: 400 },
      );
    }

    if (message.length < 10 || message.length > 3000) {
      return NextResponse.json(
        { error: "Please write a message between 10 and 3000 characters." },
        { status: 400 },
      );
    }

    const current = await readCmsData();
    fallbackEmail = current.channel.email || fallbackEmail;

    const entry: ContactMessage = {
      id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      name,
      email,
      inquiryType,
      company: company || undefined,
      message,
      createdAt: new Date().toISOString(),
      read: false,
    };

    await writeCmsData({
      ...current,
      messages: [entry, ...current.messages].slice(0, 200),
    });

    revalidatePath("/admin");

    return NextResponse.json({ ok: true });
  } catch (error) {
    if (error instanceof ReadOnlyStorageError) {
      return NextResponse.json(
        {
          error: `Inbox storage is not connected on this deployment yet. Please write directly to ${fallbackEmail}.`,
          fallbackEmail,
        },
        { status: 503 },
      );
    }

    console.error("[api/contact] Error:", error);
    return NextResponse.json(
      { error: "Unable to send your message right now. Please try again." },
      { status: 500 },
    );
  }
}

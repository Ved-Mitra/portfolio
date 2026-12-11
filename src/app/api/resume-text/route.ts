import { NextResponse } from "next/server";
import { extractResumePlainText } from "@/lib/resumeText";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const result = await extractResumePlainText();
    return NextResponse.json(result, {
      headers: {
        "Cache-Control": "no-store",
      },
    });
  } catch {
    return NextResponse.json(
      { text: "Unable to parse /resume-main.pdf right now.", numPages: 0 },
      { status: 500 }
    );
  }
}

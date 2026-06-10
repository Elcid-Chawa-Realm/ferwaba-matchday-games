import { NextResponse } from "next/server";
import { z } from "zod";
import { data } from "@/lib/data";

const JoinSchema = z.object({
  eventCode: z.string().min(3),
  nickname: z.string().min(2).max(24),
  deviceId: z.string().optional(),
});

export async function POST(request: Request) {
  const body = JoinSchema.safeParse(await request.json());
  if (!body.success) {
    return NextResponse.json({ error: "Invalid join details." }, { status: 400 });
  }

  const result = await data.joinFan(body.data.eventCode, body.data.nickname, body.data.deviceId);
  if (!result) {
    return NextResponse.json({ error: "Event code not found." }, { status: 404 });
  }

  if ("error" in result) {
    return NextResponse.json({ error: result.error }, { status: 403 });
  }

  return NextResponse.json({
    fanId: result.fan.id,
    eventId: result.event.id,
    nickname: result.fan.nickname,
  });
}

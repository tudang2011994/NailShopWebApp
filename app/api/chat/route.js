import { getChatReply } from "@/lib/chat";

export async function POST(request) {
  try {
    const { history = [], message } = await request.json();

    // Basic checks so nobody sends empty or huge messages
    if (!message || typeof message !== "string" || message.length > 1000) {
      return Response.json({ error: "Invalid message" }, { status: 400 });
    }
    if (!Array.isArray(history)) {
      return Response.json({ error: "Invalid history" }, { status: 400 });
    }

    // Keep only the last 20 messages to limit cost
    const { reply, images } = await getChatReply(history.slice(-20), message);
    return Response.json({ reply, images });
  } catch (err) {
    console.error("Chat error:", err);
    return Response.json({ error: "Something went wrong" }, { status: 500 });
  }
}

import { NextRequest, NextResponse } from "next/server";

/**
 * WhatsApp Cloud API Integration
 * 
 * This route supports two modes:
 * 1. Direct API (Meta WhatsApp Cloud API) - requires WHATSAPP_TOKEN and PHONE_ID env vars
 * 2. Fallback to wa.me links (always works, zero config)
 * 
 * For production, get your credentials from:
 * https://developers.facebook.com/docs/whatsapp/cloud-api
 * 
 * Pricing: ~$0.005/message via Twilio or direct Meta API
 */

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { phone, scorecardTitle, totalScore, maxScore, percentage, tier, categoryScores } = body;

    if (!phone) {
      return NextResponse.json({ error: "Phone number required" }, { status: 400 });
    }

    // Clean phone number (remove non-digits, ensure country code)
    const cleanPhone = phone.replace(/\D/g, "");
    if (cleanPhone.length < 10) {
      return NextResponse.json({ error: "Invalid phone number" }, { status: 400 });
    }

    // Check if WhatsApp API credentials are configured
    const whatsappToken = process.env.WHATSAPP_TOKEN;
    const phoneId = process.env.WHATSAPP_PHONE_ID;

    if (whatsappToken && phoneId) {
      // Mode 1: Direct API call to Meta WhatsApp Cloud API
      try {
        const message = formatWhatsAppMessage(scorecardTitle, totalScore, maxScore, percentage, tier, categoryScores);

        const response = await fetch(
          `https://graph.facebook.com/v18.0/${phoneId}/messages`,
          {
            method: "POST",
            headers: {
              Authorization: `Bearer ${whatsappToken}`,
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              messaging_product: "whatsapp",
              to: cleanPhone,
              type: "text",
              text: { body: message },
            }),
          }
        );

        if (response.ok) {
          return NextResponse.json({ success: true, method: "api" });
        } else {
          const error = await response.json();
          console.error("WhatsApp API error:", error);
          // Fall through to wa.me link method
        }
      } catch (apiError) {
        console.error("WhatsApp API call failed:", apiError);
        // Fall through to wa.me link method
      }
    }

    // Mode 2: Generate wa.me link (always works, no API credentials needed)
    const message = formatWhatsAppMessage(scorecardTitle, totalScore, maxScore, percentage, tier, categoryScores);
    const waMeLink = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;

    return NextResponse.json({ 
      success: true, 
      method: "link",
      link: waMeLink,
      message: "Click the link to send results via WhatsApp"
    });

  } catch (error) {
    console.error("Error sending WhatsApp:", error);
    return NextResponse.json({ error: "Failed to send WhatsApp" }, { status: 500 });
  }
}

function formatWhatsAppMessage(
  title: string,
  totalScore: number,
  maxScore: number,
  percentage: number,
  tier: string,
  categoryScores: Record<string, any>
): string {
  let message = `🎯 *${title}*\n`;
  message += `*Your Results*\n\n`;
  message += `*Score:* ${percentage}% (${totalScore}/${maxScore})\n`;
  message += `*Tier:* ${tier}\n\n`;

  if (Object.keys(categoryScores).length > 0) {
    message += `*Breakdown:*\n`;
    Object.entries(categoryScores).forEach(([cat, data]: [string, any]) => {
      message += `• ${cat}: ${data.percentage}%\n`;
    });
    message += `\n`;
  }

  message += `Powered by Knowledge Base`;
  return message;
}
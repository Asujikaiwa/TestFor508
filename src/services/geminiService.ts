import { GoogleGenAI } from "@google/genai";

// ตรวจสอบ API Key (เผื่อกรณีลืมใส่ใน .env)
const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
if (!apiKey) {
  console.error("Missing Gemini API Key. Please check your .env file.");
}

const ai = new GoogleGenAI({ apiKey: apiKey || "" });

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}

export const sendMessageToGemini = async (
  message: string,
  history: ChatMessage[] = []
): Promise<string> => {
  try {
    // ใช้โมเดล 3.0 Pro สำหรับแชท (ตามที่คุณต้องการ)
    const modelId = 'gemini-2.5-flash';
    
    // System Instruction สำหรับ Luxe AI Stylist
    const systemInstruction = `คุณคือ Luxe AI สไตลิสต์ส่วนตัวระดับพรีเมียม
    หน้าที่ของคุณคือให้คำแนะนำแฟชั่นตามสีผิว (Personal Color)
    โทนการพูด: เป็นกันเอง, ดูแพง, เป็นมืออาชีพ, และให้กำลังใจ (ใช้ภาษาไทยครับ)`;

    const chat = ai.chats.create({
      model: modelId,
      config: {
        systemInstruction: systemInstruction,
      },
      history: history.map(h => ({
        role: h.role,
        parts: [{ text: h.text }],
      })),
    });

    const result = await chat.sendMessage({
      message: message
    });

    return result.text || "ขออภัยครับ ระบบไม่สามารถตอบกลับได้ในขณะนี้";
  } catch (error) {
    console.error("Gemini Chat Error:", error);
    return "เกิดข้อผิดพลาดในการเชื่อมต่อ โปรดลองใหม่อีกครั้ง";
  }
};

interface AnalysisResponse {
  text: string;
  tone: 'warm' | 'cool' | 'neutral' | null;
}

export const analyzeImageStyle = async (base64Image: string): Promise<AnalysisResponse> => {
  try {
    const cleanBase64 = base64Image.replace(/^data:image\/(png|jpeg|jpg);base64,/, "");
    
    // 🔴 แก้ไข: เปลี่ยนจาก gemini-2.5-flash-image (ไม่มีจริง) เป็น gemini-3-flash-preview
    // Gemini 3.0 Flash รองรับการวิเคราะห์รูปภาพได้รวดเร็วและแม่นยำครับ
    const modelId = 'gemini-3-flash-preview'; 

    const prompt = `วิเคราะห์ Personal Color และแนะนำการแต่งตัวจากรูปภาพนี้อย่างละเอียด
    
    ตอบเป็น "ภาษาไทย" โดยใช้รูปแบบ Markdown ดังนี้:
    
    ### 1. วิเคราะห์สีผิว (Skin Tone Analysis) ✨
    * **Tone:** (ระบุว่าเป็น Warm, Cool, หรือ Neutral)
    * **Season:** (Spring, Summer, Autumn, Winter)
    
    ### 2. ลุคที่ใช่สำหรับคุณ (Total Look Recommendation) 👗
    แนะนำการแต่งตัวแบบครบเซ็ตที่เหมาะกับ Season ของเขา:
    * **สไตล์ (Vibe):** (เช่น "Clean Girl", "Old Money", "Streetwear Chic")
    * **เสื้อ (Top):** ระบุสีและทรง (เช่น "เสื้อเชิ้ตผ้าไหมสีลาเวนเดอร์")
    * **กางเกง/กระโปรง (Bottom):** ระบุสีและทรง
    * **รองเท้า (Shoes):** แบบและสี
    * **เครื่องประดับ (Accessories):** สีโลหะ (ทอง/เงิน) และไอเทมที่แนะนำ

    ### 3. เคล็ดลับจากสไตลิสต์ 💡
    คำแนะนำสั้นๆ 1 ประโยคเพื่อเสริมความมั่นใจ
    
    IMPORTANT SYSTEM INSTRUCTION:
    At the very end of your response, strictly output one of these tags alone on a new line for system parsing:
    [[TONE:WARM]] or [[TONE:COOL]] or [[TONE:NEUTRAL]]
    Do not add any text after this tag.`;

    const response = await ai.models.generateContent({
      model: modelId,
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: 'image/jpeg',
              data: cleanBase64
            }
          },
          { text: prompt }
        ]
      }
    });

    const fullText = response.text || "ไม่สามารถวิเคราะห์รูปภาพได้";
    
    // Parse the hidden tone tag
    let tone: 'warm' | 'cool' | 'neutral' | null = null;
    let displayText = fullText;

    if (fullText.includes('[[TONE:WARM]]')) {
      tone = 'warm';
      displayText = fullText.replace('[[TONE:WARM]]', '').trim();
    } else if (fullText.includes('[[TONE:COOL]]')) {
      tone = 'cool';
      displayText = fullText.replace('[[TONE:COOL]]', '').trim();
    } else if (fullText.includes('[[TONE:NEUTRAL]]')) {
      tone = 'neutral';
      displayText = fullText.replace('[[TONE:NEUTRAL]]', '').trim();
    }

    return { text: displayText, tone };
  } catch (error) {
    console.error("Gemini Vision Error:", error);
    return { text: "เกิดข้อผิดพลาดในการวิเคราะห์รูปภาพ (ตรวจสอบ Model ID หรือ API Key)", tone: null };
  }
};
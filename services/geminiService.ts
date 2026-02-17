
import { GoogleGenAI } from "@google/genai";

// Secure API initialization with fallback check
const getAIClient = () => {
  const apiKey = typeof process !== 'undefined' ? process.env.API_KEY : '';
  return new GoogleGenAI({ apiKey: apiKey || '' });
};

export const checkInteractions = async (medicines: string[]) => {
  try {
    const ai = getAIClient();
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: `بصفتك خبير صيدلاني، هل هناك تفاعلات دوائية بين هذه الأدوية؟ ${medicines.join(', ')}. يرجى الرد بالعربية مع توضيح شدة التفاعل.`,
    });
    return response.text;
  } catch (error) {
    console.error("Gemini Error:", error);
    return "عذراً، حدث خطأ أثناء فحص التفاعلات الدوائية. تأكد من توفر مفتاح الـ API.";
  }
};

export const getSmartStockAdvice = async (stockSummary: string) => {
  try {
    const ai = getAIClient();
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `بناءً على حالة المخزون التالية في الصيدلية، ما هي توصياتك للشراء وتقليل التوالف؟ ${stockSummary}. الرد بالعربية ونقاط مختصرة.`,
    });
    return response.text;
  } catch (error) {
    return "تعذر الحصول على نصيحة ذكية حالياً.";
  }
};

import { GoogleGenerativeAI } from '@google/generative-ai';

// ⚠️ สำคัญ: ตั้งค่า EXPO_PUBLIC_GEMINI_API_KEY ในไฟล์ .env (ดูตัวอย่างที่ .env.example)
// รับ API Key ฟรีได้ที่: https://makersuite.google.com/app/apikey
const API_KEY = process.env.EXPO_PUBLIC_GEMINI_API_KEY;

if (!API_KEY) {
    console.warn('ไม่พบ EXPO_PUBLIC_GEMINI_API_KEY — สร้างไฟล์ .env จาก .env.example ก่อนใช้งาน');
}

// สร้าง instance ของ Gemini AI
const genAI = new GoogleGenerativeAI(API_KEY);

// ใช้ model gemini-pro สำหรับ text generation
export const geminiModel = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

// ฟังก์ชันสำหรับสร้างสูตรอาหารจากวัตถุดิบ
export const generateRecipeFromIngredients = async (ingredients) => {
    try {
        const { meat, vegetable, fruit } = ingredients;

        // กรองข้อมูลที่ไม่ว่าง
        const meatList = meat.filter(item => item.trim() !== '');
        const vegList = vegetable.filter(item => item.trim() !== '');
        const fruitList = fruit.filter(item => item.trim() !== '');

        // สร้าง prompt แบบกระชับ
        const allIngredients = [...meatList, ...vegList, ...fruitList].join(', ');
        const prompt = `วัตถุดิบ: ${allIngredients}

แนะนำ 1 เมนูอาหารไทยหรือเมนูทั่วไป ตามรูปแบบ:

🍳 [ชื่อเมนูสั้นๆพยางค์เดียว]

ส่วนผสม:
- [ปริมาณ]

วิธีทำ:
1. [ขั้นตอนสั้นๆ]
2. [ขั้นตอนสั้นๆ]
3. [ขั้นตอนสั้นๆ]

⏱️ เวลา: [X นาที]
📊 ระดับ: [ง่าย/ปานกลาง/ยาก]
🍽️ สำหรับ: [X ท่าน]

**สำคัญ: ชื่อเมนูต้องสั้น กระชับ ไม่เกิน 4 คำ ไม่ต้องมีคำว่า "เมนู:" หรือคำทักทายใดๆ เขียนแค่ชื่อเมนูตรงๆ**`;

        const result = await geminiModel.generateContent(prompt);
        const response = await result.response;
        const text = response.text();

        return text;
    } catch (error) {
        console.error('Error generating recipe:', error);
        throw error;
    }
};

// ฟังก์ชันสำหรับสนทนาต่อ (refine recipe)
export const chatWithAI = async (conversationHistory, userMessage) => {
    try {
        // สร้าง context จากประวัติการสนทนา
        let context = 'คุณเป็น AI Chef ที่กำลังช่วยแนะนำสูตรอาหาร\n\n';
        context += 'ประวัติการสนทนา:\n';

        // เพิ่มประวัติการสนทนาก่อนหน้า
        conversationHistory.forEach(msg => {
            if (msg.isUser) {
                context += `ผู้ใช้: ${msg.text}\n`;
            } else {
                context += `AI Chef: ${msg.text}\n`;
            }
        });

        context += `\nผู้ใช้: ${userMessage}\n\nกรุณาตอบคำถามหรือปรับเปลี่ยนสูตรอาหารตามที่ผู้ใช้ร้องขอ ตอบเป็นภาษาไทย อธิบายให้ชัดเจน และใช้ emoji ให้น่าสนใจ`;

        const result = await geminiModel.generateContent(context);
        const response = await result.response;
        const text = response.text();

        return text;
    } catch (error) {
        console.error('Error chatting with AI:', error);
        throw error;
    }
};

// ฟังก์ชันสำหรับดึงข้อมูลโภชนาการของเมนูอาหาร
export const getNutritionInfo = async (recipeName, ingredients = [], servings = 1) => {
    try {
        // สร้างรายการวัตถุดิบ
        let ingredientsList = '';
        if (ingredients && ingredients.length > 0) {
            ingredientsList = '\n\nวัตถุดิบ:\n';
            ingredients.forEach(ing => {
                if (typeof ing === 'string') {
                    ingredientsList += `- ${ing}\n`;
                } else if (ing.name && ing.amount) {
                    ingredientsList += `- ${ing.name} ${ing.amount}\n`;
                } else if (ing.name) {
                    ingredientsList += `- ${ing.name}\n`;
                }
            });
        }

        const prompt = `วิเคราะห์คุณค่าทางโภชนาการของเมนู "${recipeName}" ${ingredientsList}

**สำคัญ: กรุณาคำนวณค่าโภชนาการต่อ 1 ที่เสิร์ฟเท่านั้น (ไม่ใช่รวมทั้งหมด ${servings} ที่)**

กรุณาให้ข้อมูลโภชนาการต่อหนึ่งที่เสิร์ฟ (per serving) ในรูปแบบ JSON เท่านั้น ไม่ต้องมีคำอธิบายเพิ่มเติม:

{
  "calories": [จำนวนแคลอรี่ต่อ 1 ที่ (kcal)],
  "protein": [จำนวนโปรตีนต่อ 1 ที่ (กรัม)],
  "carbs": [จำนวนคาร์โบไฮเดรตต่อ 1 ที่ (กรัม)],
  "fat": [จำนวนไขมันต่อ 1 ที่ (กรัม)],
  "fiber": [จำนวนใยอาหารต่อ 1 ที่ (กรัม)],
  "sugar": [จำนวนน้ำตาลต่อ 1 ที่ (กรัม)],
  "sodium": [จำนวนโซเดียมต่อ 1 ที่ (มิลลิกรัม)],
  "servingSize": "1 ที่"
}

หมายเหตุ: ถ้าสูตรอาหารนี้ทำได้ ${servings} ที่ ให้คำนวณโดยหารทั้งหมดด้วย ${servings} เพื่อให้ได้ค่าต่อ 1 ที่เสิร์ฟ`;

        const result = await geminiModel.generateContent(prompt);
        const response = await result.response;
        const text = response.text();

        // แยก JSON ออกจาก response
        const jsonMatch = text.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
            const nutritionData = JSON.parse(jsonMatch[0]);
            return nutritionData;
        } else {
            throw new Error('ไม่สามารถแปลงข้อมูลโภชนาการได้');
        }
    } catch (error) {
        console.error('Error getting nutrition info:', error);
        // Return default values if error
        return {
            calories: 0,
            protein: 0,
            carbs: 0,
            fat: 0,
            fiber: 0,
            sugar: 0,
            sodium: 0,
            servingSize: `${servings} ที่`,
            error: true,
            errorMessage: error.message
        };
    }
};

export default { geminiModel, generateRecipeFromIngredients, chatWithAI, getNutritionInfo };

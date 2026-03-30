import { GoogleGenerativeAI } from "@google/generative-ai";

const apiKey = import.meta.env.VITE_GEMINI_API_KEY;

const genAI = new GoogleGenerativeAI(apiKey);

export async function askAI(prompt: string) {

  const model = genAI.getGenerativeModel({
    model: "gemini-2.5-flash"
  });

  const result = await model.generateContent(prompt);

  const response = await result.response;

  return response.text();
}

// import axios from "axios";

// const HF_API_KEY = "YOUR_HUGGINGFACE_TOKEN"; // 🔥 paste here

// export const askAI = async (prompt: string) => {
//   try {
//     const response = await axios.post(
//       "https://api-inference.huggingface.co/models/google/flan-t5-large",
//       {
//         inputs: prompt,
//       },
//       {
//         headers: {
//           Authorization: `Bearer ${HF_API_KEY}`,
//         },
//       }
//     );

//     return response.data[0]?.generated_text || "No response";
//   } catch (error: any) {
//     console.error(error.response?.data || error.message);
//     return "Error generating response";
//   }
// };

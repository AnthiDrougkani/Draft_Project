
import { GoogleGenAI, Type } from "@google/genai";
import { Question } from "../types";

export async function generateQuestion(subject: string, age: number, level: number, history: string[]): Promise<Question> {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const difficulty = level === 1 ? "βασικές έννοιες" : level < 4 ? "εφαρμογή γνώσεων" : "προχωρημένη και συνδυαστική σκέψη";
  
  const historyContext = history.length > 0 
    ? `\nΣΗΜΑΝΤΙΚΟ: Μην επαναλάβεις τις παρακάτω ερωτήσεις ή απαντήσεις που έχουν ήδη τεθεί: ${history.join(", ")}. Εστίασε σε μια διαφορετική πτυχή του θέματος.`
    : "";

  const prompt = `Λειτούργησε ως Game Master ενός εκπαιδευτικού παιχνιδιού. 
  Δημιούργησε μια εκπαιδευτική ερώτηση για μαθητή ${age} ετών με θέμα "${subject}". 
  Επίπεδο δυσκολίας: ${level} (${difficulty}).
  Η ερώτηση πρέπει να είναι ελκυστική και να αποτελεί μέρος μιας αποστολής.
  ΕΠΙΠΛΕΟΝ: Επίλεξε ένα κατάλληλο emoji (conceptEmoji) που αντιπροσωπεύει τη σωστή απάντηση ή την έννοια (π.χ. αν η ερώτηση είναι για τη βαρύτητα βάλε 🍎 ή 🌍, αν είναι για τήξη βάλε 💧).
  ${historyContext}
  Γλώσσα: Ελληνικά.`;

  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          text: { type: Type.STRING, description: "Το κείμενο της ερώτησης." },
          options: { 
            type: Type.ARRAY, 
            items: { type: Type.STRING },
            description: "Ακριβώς 4 επιλογές." 
          },
          correctIndex: { type: Type.NUMBER, description: "Ο δείκτης της σωστής απάντησης." },
          hint: { type: Type.STRING, description: "Μια διακριτική βοήθεια." },
          explanation: { type: Type.STRING, description: "Μια σύντομη εξήγηση." },
          conceptEmoji: { type: Type.STRING, description: "Ένα emoji που αναπαριστά την έννοια." }
        },
        required: ["text", "options", "correctIndex", "hint", "explanation", "conceptEmoji"]
      }
    }
  });

  const jsonStr = response.text.trim();
  const data = JSON.parse(jsonStr);
  return {
    ...data,
    id: Math.random().toString(36).substr(2, 9)
  };
}

export async function generateStoryIntro(subject: string, age: number): Promise<string> {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const prompt = `Δημιούργησε μια σύντομη, παιχνιδιάρικη εισαγωγή αποστολής 2 προτάσεων για έναν μαθητή ${age} ετών που ξεκινά μια μαθησιακή περιπέτεια στο θέμα "${subject}". 
  Ύφος: Περιπετειώδες και φιλικό. Γλώσσα: Ελληνικά.`;
  
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: prompt
  });
  
  return response.text;
}

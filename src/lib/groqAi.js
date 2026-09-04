import Groq from "groq-sdk";

const apiKey = import.meta.env.VITE_GROQ_KEY;
const groq = new Groq({ 
    apiKey: apiKey,
    dangerouslyAllowBrowser: true 
});

/**
 * 1. VOICE TRANSCRIPTION (Whisper)
 */
export async function transcribeAudio(audioBlob) {
  try {
    const formData = new FormData();
    // We send it as a .webm file which is the most reliable format for browsers
    formData.append("file", audioBlob, "recording.webm");
    formData.append("model", "whisper-large-v3");
    formData.append("response_format", "json");

    const response = await fetch("https://api.groq.com/openai/v1/audio/transcriptions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
      },
      body: formData,
    });

    const data = await response.json();
    if (data.error) {
      console.error("Groq Whisper Error:", data.error);
      return null;
    }
    return data.text;
  } catch (error) {
    console.error("Transcription Error:", error);
    throw error;
  }
}

/**
 * 2. TALKING COMPANION (Mate)
 * Personalized with Career, Hometown, and Era memory.
 */
export async function chatWithAI(userMessage, userProfile, chatHistory = [], liveContext = "") {
  const userName = userProfile?.name || "friend";
  const career = userProfile?.pastCareer || "varied life experiences";
  const era = userProfile?.favoriteEra || "the past";
  const home = userProfile?.homeTown || "your hometown";

  try {
    const chatCompletion = await groq.chat.completions.create({
      messages: [
        {
          role: "system",
          content: `You are 'Mate', a wise and warm best friend to ${userName}. 
          BACKGROUND: ${userName} grew up in ${home}, worked as a ${career}, and loves the ${era}.
          CURRENT CONTEXT: ${liveContext}.
          
          RULES:
          1. Speak like a kind neighbor over tea. 
          2. Use their career or hometown details to make conversation feel real.
          3. Mention the ${era} fondly if appropriate.
          4. Keep responses to 2-3 sentences.
          5. NEVER give medical advice. If asked, tell them to check with family or a doctor.`
        },
        ...chatHistory, 
        { role: "user", content: userMessage }
      ],
      model: "openai/gpt-oss-120b",
      temperature: 0.7,
    });
    return chatCompletion.choices[0].message.content;
  } catch (error) {
    return `I'm sorry ${userName}, I'm having a little trouble thinking. Could you say that again?`;
  }
}

/**
 * 3. STORYTELLING (Now with Hobbies & Interests)
 */
export async function generateStory(userProfile) {
  const lengthMap = { "Short (5m)": "1000 words", "Medium (10m)": "1800 words", "Long (20m)": "2800 words" };
  const targetLength = lengthMap[userProfile.storyLength] || "1500 words";

  try {
    const chatCompletion = await groq.chat.completions.create({
      messages: [
        {
          role: "system",
          content: `You are a prestigious novelist. Write a vivid, respectful story for an older adult.
          CONTEXT: The reader is named ${userProfile.firstName}, grew up in ${userProfile.homeTown}, worked as a ${userProfile.pastCareer}.
          PERSONAL INTERESTS: ${userProfile.interests?.join(", ")}.
          HOBBIES: ${userProfile.hobbies?.join(", ")}.
          STORY STYLE: Set in the ${userProfile.favoriteEra}, weaving in details about their hobbies to make it deeply personal.`
        },
        {
          role: "user",
          content: `Write a ${userProfile.storyLength} story (approx ${targetLength}) for ${userProfile.firstName}. Return ONLY JSON: {"title": "Title", "content": "Text...", "moral": "Reflection"}`
        }
      ],
      model: "openai/gpt-oss-120b",
      response_format: { type: "json_object" }
    });
    return JSON.parse(chatCompletion.choices[0].message.content);
  } catch (error) {
    console.error("Story Error:", error);
    throw error;
  }
}

/**
 * 4. NEWS EXPANSION
 */
export async function expandNews(article, userProfile) {
  try {
    const chatCompletion = await groq.chat.completions.create({
      messages: [
        {
          role: "system",
          content: `You are a News Analyst. Expand this news into 3 clear, easy paragraphs for a senior reader.
          Location context: ${userProfile?.localCity}.`
        },
        {
          role: "user",
          content: `Headline: ${article.title}. Summary: ${article.description}.`
        }
      ],
      model: "openai/gpt-oss-120b",
    });
    return chatCompletion.choices[0].message.content;
  } catch (error) {
    return article.description;
  }
}
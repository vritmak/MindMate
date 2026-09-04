/**
 * Finds the best available natural-sounding voice in the browser.
 * Prioritizes "Natural", "Google", and "Online" labels.
 */
export const getBestVoice = (lang = "en-US") => {
  const voices = window.speechSynthesis.getVoices();
  
  // 1. Try to find "Natural" (Microsoft Edge) or "Google" (Chrome) voices
  let bestVoice = voices.find(v => 
    v.lang.includes(lang) && 
    (v.name.includes("Natural") || v.name.includes("Google") || v.name.includes("Online"))
  );

  // 2. Fallback to any English/Hindi voice if the premium one isn't found
  if (!bestVoice) {
    bestVoice = voices.find(v => v.lang.includes(lang));
  }

  return bestVoice;
};

/**
 * Shared function to stop all speech (used when navigating)
 */
export const stopSpeaking = () => {
  window.speechSynthesis.cancel();
};
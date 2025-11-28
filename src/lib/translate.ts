import axios from 'axios';

export async function translateText(text: string, targetLang: string) {
    const apiKey = process.env.NEXT_PUBLIC_GOOGLE_TRANSLATE_API_KEY;
    const url = `https://translation.googleapis.com/language/translate/v2?key=${apiKey}`;

    try {
        const response = await axios.post(url, {
            q: text,
            target: targetLang,
        });

        return response.data.data.translations[0].translatedText;
    } catch (error) {
        console.error('Translation error:', error);
        return text;
    }
}

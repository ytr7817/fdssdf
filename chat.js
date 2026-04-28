export default async function handler(req, res) {
    // הגדרות CORS - חובה כדי שהאתר שלך יוכל לפנות לשרת הזה
    res.setHeader('Access-Control-Allow-Credentials', true);
    res.setHeader('Access-Control-Allow-Origin', '*'); // מאפשר גישה מכל דומיין (כולל ytranker.org)
    res.setHeader('Access-Control-Allow-Methods', 'OPTIONS,POST');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

    // טיפול בבקשת Preflight של הדפדפן
    if (req.method === 'OPTIONS') {
        res.status(200).end();
        return;
    }

    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Method not allowed' });
    }

    try {
        const response = await fetch("https://api.anthropic.com/v1/messages", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "x-api-key": process.env.CLAUDE_API_KEY, // המפתח המוסתר
                "anthropic-version": "2023-06-01"
            },
            body: JSON.stringify({
                model: "claude-haiku-4-5-20251001",
                max_tokens: 1024,
                system: req.body.system,
                messages: req.body.messages
            })
        });

        const data = await response.json();
        
        if (!response.ok) {
            throw new Error(data.error?.message || 'API Error');
        }

        res.status(200).json(data);
        
    } catch (error) {
        console.error("Server Error:", error);
        res.status(500).json({ error: 'Failed to fetch from AI' });
    }
}
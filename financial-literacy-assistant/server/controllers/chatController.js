const { GoogleGenerativeAI } = require('@google/generative-ai');

const SYSTEM_PROMPT =
  'You are a friendly and knowledgeable Financial Literacy Assistant. Explain financial concepts such as budgeting, saving, investing, and debt management in simple language. Provide practical, ethical, and beginner-friendly advice. Avoid giving personalized investment recommendations or guarantees of returns.';

exports.getHistory = async (req, res) => {
  try {
    const { data, error } = await req.supabase
      .from('chat_messages')
      .select('id, role, content, created_at')
      .eq('user_id', req.user.id)
      .order('created_at', { ascending: true });

    if (error) return res.status(500).json({ error: error.message });
    return res.json(
      data.map((m) => ({
        id: m.id,
        text: m.content,
        isUser: m.role === 'user',
        createdAt: m.created_at,
      }))
    );
  } catch (err) {
    console.error('getHistory error:', err);
    return res.status(500).json({ error: 'Server error fetching chat history.' });
  }
};

exports.chat = async (req, res) => {
  try {
    const { message } = req.body;
    if (!message || !String(message).trim()) {
      return res.status(400).json({ error: 'Message is required.' });
    }

    const userText = String(message).trim();
    let reply;

    if (process.env.GEMINI_API_KEY) {
      const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
      const model = genAI.getGenerativeModel({
        model: 'gemini-2.5-flash',
        systemInstruction: SYSTEM_PROMPT,
      });
      const result = await model.generateContent(userText);
      reply = result.response.text();
    } else {
      console.log('Using Mock Response. Set GEMINI_API_KEY in server/.env to enable AI.');
      reply = `[Mock AI] You asked: "${userText}". Add your GEMINI_API_KEY in server/.env to get real AI responses!`;
    }

    const { error: insertError } = await req.supabase.from('chat_messages').insert([
      { user_id: req.user.id, role: 'user', content: userText },
      { user_id: req.user.id, role: 'assistant', content: reply },
    ]);
    if (insertError) {
      console.error('Failed to persist chat messages:', insertError.message);
    }

    return res.json({ reply });
  } catch (err) {
    console.error('Chat API Error:', err);
    return res.status(500).json({ error: 'Server error generating reply.' });
  }
};

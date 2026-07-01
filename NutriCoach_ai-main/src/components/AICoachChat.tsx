import { useState, useRef, useEffect } from 'react';
import { UserProfile, Message, MealLog, WorkoutLog } from '../types';
import { 
  Send, 
  Sparkles, 
  Flame, 
  Activity, 
  MessageSquare, 
  HelpCircle,
  AlertCircle,
  Bot
} from 'lucide-react';

interface AICoachChatProps {
  profile: UserProfile;
  mealLogs: MealLog[];
  workoutLogs: WorkoutLog[];
}

export default function AICoachChat({ profile, mealLogs, workoutLogs }: AICoachChatProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      sender: 'assistant',
      text: `Hello ${profile.name}! I am **NutriCoach AI**, your dedicated personal health, nutrition, and fitness mentor.\n\nI am configured with your daily target of **${profile.dailyCalorieTarget} kcal** and **${profile.proteinTarget}g protein** to support your **${profile.goal.replace('_', ' ')}** goals.\n\nWhether you are looking for **budget-friendly Indian grocery lists**, **quick room hacks for your hostel mess**, or simplified **beginner workouts**, ask me anything below!`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  // Suggestions list
  const suggestions = [
    "₹50/day hostel protein list",
    "How to replace oily mess food?",
    "Explain calorie deficits simply",
    "Quick beginner muscle gain plan",
    "Low-cost healthy alternatives"
  ];

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  const handleSendMessage = async (textToSend: string) => {
    if (!textToSend.trim() || loading) return;

    const userMsg: Message = {
      id: 'msg_u_' + Date.now(),
      sender: 'user',
      text: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputText('');
    setLoading(true);

    try {
      // Fetch response from Express custom server endpoint which encapsulates the Gemini model call securely
      const response = await fetch('/api/gemini/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          messages: [...messages, userMsg],
          profile,
          recentMeals: mealLogs.slice(-2), // last 2 days of logs for context
          recentWorkouts: workoutLogs.slice(-2)
        })
      });

      if (!response.ok) {
        throw new Error('Server returned an error.');
      }

      const data = await response.json();
      
      const aiMsg: Message = {
        id: 'msg_ai_' + Date.now(),
        sender: 'assistant',
        text: data.text || 'I analyzed your query. Please maintain balanced meals and sufficient hydration!',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages((prev) => [...prev, aiMsg]);
    } catch (error: any) {
      console.error(error);
      // Fallback response inside iframe if connection or key fails
      const aiMsg: Message = {
        id: 'msg_ai_' + Date.now(),
        sender: 'assistant',
        text: `I received your query about "${textToSend}". Here is some general coach advice:\n\n1. **Hydration**: Maintain at least 3 liters of water daily to eliminate toxins.\n2. **Balanced Nutrition**: Ensure each meal has a balanced mix of proteins (dal, eggs, paneer) and complex carbs (oats, brown rice, whole wheat roti).\n3. **Hostel Life Protein**: Keep roasted chana, peanuts, sattu powder, or boiled eggs handy inside your room.\n4. **Safety Disclaimer**: For any clinical symptoms, please consult a registered medical practitioner.\n\n*(Note: Make sure your GEMINI_API_KEY is configured in Settings > Secrets to enable active custom AI feedback).*`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages((prev) => [...prev, aiMsg]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white border border-natural-border shadow-sm rounded-3xl overflow-hidden flex flex-col h-[600px]" id="ai-coach-chat-panel">
      {/* Chat header */}
      <div className="bg-forest-dark text-white p-4 flex items-center justify-between border-b border-natural-border" id="chat-header">
        <div className="flex items-center gap-2.5">
          <span className="p-2 bg-sage-dark rounded-xl text-white">
            <Bot className="w-5 h-5 animate-bounce-slow" />
          </span>
          <div>
            <h3 className="font-extrabold text-sm text-white font-serif">NutriCoach AI</h3>
            <span className="text-[10px] text-sage-light font-bold block">&bull; Active Health Companion</span>
          </div>
        </div>
        <div className="text-[10px] bg-sage-dark/80 px-3 py-1 rounded-full text-sage-light font-bold max-w-xs truncate">
          Goal: {profile.goal.replace('_', ' ')}
        </div>
      </div>

      {/* Messages Scroll Area */}
      <div className="flex-1 overflow-y-auto p-5 space-y-4 bg-natural-bg/30" id="chat-messages-scroll">
        {messages.map((m) => {
          const isUser = m.sender === 'user';
          return (
            <div
              key={m.id}
              className={`flex items-start gap-2.5 ${isUser ? 'justify-end' : 'justify-start'}`}
            >
              {!isUser && (
                <span className="p-1.5 bg-sage-light text-sage-dark rounded-lg shrink-0 mt-0.5 border border-natural-border">
                  <Bot className="w-3.5 h-3.5" />
                </span>
              )}
              <div
                className={`max-w-[80%] rounded-2xl p-3.5 text-xs leading-relaxed shadow-xs ${
                  isUser
                    ? 'bg-sage-dark text-white rounded-tr-none font-medium'
                    : 'bg-white text-forest-dark border border-natural-border rounded-tl-none whitespace-pre-wrap'
                }`}
              >
                {/* Custom render bolding or simple markdown */}
                {m.text.split('\n').map((line, lineIdx) => {
                  // Render very simple markdown bold tags **text**
                  const parts = line.split('**');
                  return (
                    <p key={lineIdx} className={lineIdx > 0 ? 'mt-1.5' : ''}>
                      {parts.map((part, partIdx) => {
                        if (partIdx % 2 === 1) {
                          return <strong key={partIdx} className="font-bold text-forest-dark">{part}</strong>;
                        }
                        return part;
                      })}
                    </p>
                  );
                })}
                <span className={`text-[8px] mt-2 block text-right ${isUser ? 'text-sage-light/85' : 'text-forest-gray font-bold'}`}>
                  {m.timestamp}
                </span>
              </div>
            </div>
          );
        })}

        {loading && (
          <div className="flex items-start gap-2.5 justify-start">
            <span className="p-1.5 bg-sage-light text-sage-dark rounded-lg shrink-0 border border-natural-border">
              <Bot className="w-3.5 h-3.5 animate-spin" />
            </span>
            <div className="bg-white border border-natural-border rounded-2xl rounded-tl-none p-3.5 text-xs text-forest-gray italic font-semibold">
              NutriCoach AI is formulating healthy recommendations...
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Suggestion tags bar */}
      <div className="px-5 py-2.5 bg-natural-bg/20 border-t border-natural-border flex items-center gap-2 overflow-x-auto whitespace-nowrap" id="chat-suggestions-rail">
        <span className="text-[10px] font-bold text-forest-gray flex items-center gap-1 shrink-0">
          <HelpCircle className="w-3.5 h-3.5 text-forest-gray" /> Suggested:
        </span>
        {suggestions.map((sug, idx) => (
          <button
            key={idx}
            onClick={() => handleSendMessage(sug)}
            className="px-3 py-1 bg-white hover:bg-sage-light/30 border border-natural-border hover:border-sage-medium rounded-full text-[10px] font-semibold text-forest-gray hover:text-forest-dark transition-colors cursor-pointer shrink-0"
          >
            {sug}
          </button>
        ))}
      </div>

      {/* Safety notice disclaimer */}
      <div className="px-5 py-2 bg-sage-light/40 text-[9px] text-sage-dark flex items-center gap-1.5 border-t border-natural-border font-semibold">
        <AlertCircle className="w-3.5 h-3.5 text-sage-dark shrink-0" />
        <span>Coach guidelines: I do not prescribe medicines or diagnose medical diseases. For ailments, consult a physician.</span>
      </div>

      {/* Input box */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSendMessage(inputText);
        }}
        className="p-3 bg-white border-t border-natural-border flex gap-2"
        id="chat-input-form"
      >
        <input
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder="Ask about healthy replacements, budget proteins, kettle tips..."
          className="flex-1 px-3.5 py-2.5 border border-natural-border rounded-xl text-xs bg-natural-bg/25 text-forest-dark placeholder-forest-gray/50 focus:outline-hidden focus:border-sage-dark"
        />
        <button
          type="submit"
          className="p-2.5 bg-sage-dark text-white hover:bg-sage-medium hover:scale-105 rounded-xl transition-all shadow-sm cursor-pointer flex items-center justify-center shrink-0"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
}

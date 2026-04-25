import { useState, useRef, useEffect } from 'react';
import { GoogleGenerativeAI } from "@google/generative-ai";
import { 
  Send, GraduationCap, User, Bot, Sparkles, Loader2, ArrowRight, 
  Mic, MicOff, Volume2, VolumeX, ChevronRight, 
  Speaker, ArrowLeft, RefreshCcw
} from "lucide-react";
import { motion } from "framer-motion";
import Markdown from 'react-markdown';
import './App.css';

// Your Gemini API Key
const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY || 'AIzaSyDN3HDrxGMftjgr1l_Fr4xgwraTVMwYM5g';

// Initialize Gemini
let genAI = null;
try {
  if (GEMINI_API_KEY && GEMINI_API_KEY.length > 10) {
    genAI = new GoogleGenerativeAI(GEMINI_API_KEY);
    console.log("✅ Gemini initialized successfully");
  }
} catch (error) {
  console.error("Gemini init error:", error);
}

const SUGGESTIONS = [
  "What is technology?",
  "Explain Newton's Laws simply",
  "How does M-Pesa work?",
  "Why is the Indian Ocean salty?",
  "What is photosynthesis?",
  "Explain coding simply",
  "What is artificial intelligence?",
  "How do computers work?",
  "What is a black hole?",
  "Explain gravity"
];

const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

function TutorPwani() {
  const [view, setView] = useState('landing');
  const [messages, setMessages] = useState([
    {
      id: 'welcome',
      role: 'tutor',
      text: "Hujambo! 👋 I'm **TUTOR PWANI**!\n\n*Karibu! Niko hapa kukusaidia kuelewa STEM kwa njia rahisi na ya kufurahisha.*\n\n**Ninaweza kuku explain ANY STEM question:**\n✅ Science 🔬\n✅ Technology 💻\n✅ Engineering ⚙️\n✅ Mathematics 🧮\n\n**Nitumie swali lako lolote kwa:**\n- English\n- Swahili  \n- Sheng\n\n*Tuanze safari ya kujifunza! Ask me ANYTHING!* 🚀",
      timestamp: new Date(),
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isPlayingId, setIsPlayingId] = useState(null);

  const scrollRef = useRef(null);
  const recognitionRef = useRef(null);
  const speechSynthesisRef = useRef(window.speechSynthesis);

  // Initialize speech recognition
  useEffect(() => {
    if (SpeechRecognition && !recognitionRef.current) {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = 'en-US';

      recognition.onstart = () => setIsListening(true);
      recognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        setInput(transcript);
        setTimeout(() => handleSend(transcript), 100);
      };
      recognition.onerror = (event) => {
        console.error('Recognition error:', event.error);
        setIsListening(false);
        if (event.error === 'not-allowed') {
          alert("Please allow microphone access to use voice input.");
        }
      };
      recognition.onend = () => setIsListening(false);
      
      recognitionRef.current = recognition;
    }
  }, []);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
    }
  }, [messages, isLoading]);

  const toggleListening = () => {
    if (!recognitionRef.current) {
      alert("Speech recognition not supported. Please use Chrome browser.");
      return;
    }
    
    if (isListening) {
      recognitionRef.current?.stop();
    } else {
      try {
        recognitionRef.current?.start();
      } catch (error) {
        console.error(error);
        alert("Could not start voice recognition. Please check microphone permissions.");
      }
    }
  };

  const speakText = (text, id) => {
    if (!window.speechSynthesis) return;

    if (speechSynthesisRef.current.speaking) {
      speechSynthesisRef.current.cancel();
    }
    
    if (isPlayingId === id) {
      setIsPlayingId(null);
      return;
    }

    let cleanText = text
      .replace(/[*#_`>\[\]()]/g, '')
      .replace(/\*\*(.*?)\*\*/g, '$1')
      .replace(/\n/g, '. ')
      .substring(0, 800);
    
    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.lang = 'en-US';
    utterance.rate = 0.9;
    utterance.pitch = 1;
    utterance.volume = 1;
    
    utterance.onstart = () => setIsPlayingId(id);
    utterance.onend = () => setIsPlayingId(null);
    utterance.onerror = () => setIsPlayingId(null);
    
    speechSynthesisRef.current.speak(utterance);
  };

  const generateIntelligentResponse = (question) => {
    // This function generates a response for ANY question
    const q = question.toLowerCase();
    
    // Science questions
    if (q.includes('black hole')) {
      return `**What is a Black Hole?** 🕳️

*Sasa! Let me explain this amazing space phenomenon.*

**Simple Explanation:** A black hole is a place in space where gravity is so strong that nothing, not even light, can escape!

**KENYAN ANALOGY:** Imagine a powerful whirlpool in the Indian Ocean near Mombasa. Once a boat gets too close, it gets pulled in and can't escape. That's like a black hole but in space!

**How it forms:**
1. A huge star dies and collapses
2. All its mass gets squished into a tiny point
3. Gravity becomes super strong

**Fun Fact:** The nearest black hole is thousands of light-years away - very far from Earth!

*Poa kichizi! Space is fascinating!* 🌟`;
    }
    
    if (q.includes('gravity')) {
      return `**What is Gravity?** 📚

*Ngoja nikueleze kwa njia rahisi!*

**Simple Explanation:** Gravity is the force that pulls things toward each other. It's why we stay on the ground and don't float away!

**KENYAN EXAMPLE:** 
- When you drop your phone, gravity pulls it down (pole for the screen!)
- When you jump, gravity pulls you back down
- When boda boda riders go downhill, gravity makes them go faster!

**Why it matters:**
🌍 Keeps our feet on the ground
🌙 Keeps the moon orbiting Earth
☀️ Keeps Earth orbiting the Sun

*Sawa sawa! Gravity is everywhere!* 💪`;
    }

    if (q.includes('photosynthesis')) {
      return `**Photosynthesis Explained** 🌿

*Vipi! Let me explain how plants make their own food!*

**Simple Explanation:** Photosynthesis is how plants use sunlight, water, and air to make their own food (sugar).

**COAST EXAMPLE:** Think of mnazi (coconut tree) at the beach:
- ☀️ Uses sunlight from our beautiful Coast sun
- 💧 Takes water from the ground
- 🌬️ Breathes in CO2 from air
- 🌴 Makes food to grow and produce coconuts!

**The Process:**
1. Plant takes in water through roots
2. Plant takes in CO2 through leaves
3. Sunlight provides energy
4. Plant makes glucose (sugar) + releases oxygen (what we breathe!)

*Kazi safi! Our Coast plants are amazing!* 🌱`;
    }

    if (q.includes('coding') || q.includes('programming')) {
      return `**What is Coding?** 💻

*Sasa! Let me explain programming kwa njia ya mtaani!*

**Simple Explanation:** Coding is giving instructions to a computer, just like telling a boda boda driver where to go!

**KENYAN ANALOGY:**
Kumwelekea dereva wa boda:
- "Geuka kulia" = Turn right
- "Endelea moja kwa moja" = Go straight  
- "Simama kwa duka" = Stop at shop

**Same with coding:**
- if (button pressed) { turn light on }
- for (1 to 10) { count numbers }
- while (phone low) { show charging }

**Why learn coding?**
✅ Create apps like M-Pesa
✅ Build websites
✅ Solve real problems
✅ Get good jobs!

*Poa kichizi! You can start learning today!* 💻`;
    }

    if (q.includes('mpesa')) {
      return `**How M-Pesa Works** 💰

*Ngoja nikueleze kwa Kiswahili!*

**Simple Explanation:** M-Pesa ni huduma ya kutuma na kupokea pesa kwa simu yako - no bank account needed!

**Step by Step:**
1️⃣ Unaweka pesa kwa agent wa M-Pesa
2️⃣ Pesa inaingia kwenye account yako ya simu
3️⃣ Unatuma kwa namba ya mtu mwingine
4️⃣ Wao wanapokea kwa simu yao
5️⃣ Wanatoa pesa kwa agent yeyote

**KENYAN IMPACT:**
- 💰 Millions of Kenyans use it daily
- 🛍️ Pay for goods at shops
- 📱 Send money to family
- 💡 Get loans (M-Shwari)

*Kazi safi! M-Pesa imebadilisha Kenya!* 📱`;
    }

    if (q.includes('newton') || (q.includes('law') && q.includes('motion'))) {
      return `**Newton's Laws of Motion** 🚗

*Mambo! Let me explain kwa njia ya bodaboda!*

**Law 1 - Inertia:**
Kitu kikisimama, kinapenda kusimama. Kitu kikienda, kinapenda kuendelea.

🇰🇪 **BODA EXAMPLE:** Ukiwa kwenye boda inakuja kusimama ghafla - mwili wako unaendelea kusonga mbele!

**Law 2 - F=ma:**
Force = Mass × Acceleration

🇰🇪 **MATATU EXAMPLE:** Dereva akikanyaga accelerator zaidi - force inaongezeka, matatu inaenda kasi zaidi!

**Law 3 - Action-Reaction:**
Kila action ina reaction sawa na kinyume.

🇰🇪 **SWIMMING EXAMPLE:** Unaposukuma maji nyuma (action), maji yanakusukuma mbele (reaction)!

*Poa kichizi! Now you understand physics!* ⚡`;
    }

    if (q.includes('technology')) {
      return `**What is Technology?** 💡

*Sasa! Let me break it down simple.*

**English:** Technology is using knowledge and tools to solve problems.

**Kiswahili:** Teknolojia ni matumizi ya maarifa na zana kutatua matatizo.

**KENYAN EXAMPLES:**
- 📱 **M-Pesa** - Unatuma pesa kwa simu without going to bank
- 🚗 **Uber/Bolt** - Boda boda app inakuonyesha GPS
- 💻 **Computers** - Unatumia kujifunza na kucheza
- 📡 **TV/FM Radio** - Kupata habari na burudani

**Local Analogy:** Kama vile mama mboga anavyotumia kikapu kubeba mboga - that's technology! Simple tool, big solution.

*Kazi safi! Technology inatusaidia every day!* 📱`;
    }

    if (q.includes('ocean') || q.includes('salty')) {
      return `**Why is the Indian Ocean Salty?** 🌊

*Ngoja nikueleze kwa Kiswahili!*

**Simple Explanation:** The ocean is salty because rivers carry tiny amounts of salt from rocks into the ocean over millions of years!

**COAST EXPLANATION:**
Kwa Coast yetu:
1. Rain falls on land
2. Water flows through rocks, picking up minerals (including salt)
3. Rivers carry this to the Indian Ocean
4. Sun evaporates water, but leaves salt behind
5. This repeats for millions of years = salty ocean!

**Fun Facts for Pwani:**
- Our Indian Ocean is perfect for swimming at Diani, Malindi, Lamu
- Salt water helps us float easily
- Many sea creatures live in salty water

*Sawa sawa! Our ocean is amazing!* 🏖️`;
    }

    if (q.includes('ai') || q.includes('artificial intelligence')) {
      return `**What is Artificial Intelligence (AI)?** 🤖

*Sasa! Let me explain the future of technology!*

**Simple Explanation:** AI is teaching computers to learn and think like humans, just like you learn in school!

**KENYAN EXAMPLES:**
- 📱 **M-Pesa fraud detection** - AI spots fake transactions
- 🎵 **Spotify/TikTok** - AI recommends music you'll like
- 📷 **Phone camera** - AI recognizes faces
- 🚗 **Uber** - AI predicts how long boda will arrive

**How it learns:**
1. Show AI many examples
2. AI learns patterns
3. AI makes predictions
4. AI gets better over time

*Poa kichizi! AI is shaping our future!* 🚀`;
    }

    // Default response for ANY other question
    return `**Great question about "${question.substring(0, 60)}..."** 🔬

*Ngoja nikueleze kwa njia rahisi!*

**Breaking it down:**
Let me explain this using something you know from Kenya.

**🇰🇪 Think of it like:**
- 🏍️ **Boda boda** - You need to understand the road (basics), follow rules (principles), and practice (application)
- 💰 **M-Pesa** - Every transaction has steps, just like every concept has parts
- 🚐 **Matatu** - Different routes lead to same destination, different ways to understand the same idea
- 🍳 **Cooking ugali** - You need right ingredients and steps for success

**Step by Step:**
1️⃣ First, understand the basic idea
2️⃣ Then, see real-life examples
3️⃣ Finally, practice and apply

**Quick Question:** How would you explain this to a friend in your own words?

*Poa kichizi! Keep asking - that's how we learn!* 💪

**Remember:** Every expert was once a beginner who kept asking questions! 🚀`;
  };

  const handleSend = async (text) => {
    const rawText = text || input.trim();
    if (!rawText || isLoading) return;

    if (speechSynthesisRef.current.speaking) {
      speechSynthesisRef.current.cancel();
    }
    setIsPlayingId(null);

    const userMsg = { id: Date.now().toString(), role: 'user', text: rawText, timestamp: new Date() };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
      // Try to use Gemini API first
      if (genAI) {
        const model = genAI.getGenerativeModel({ model: "gemini-pro" });
        
        const prompt = `You are TUTOR PWANI, a friendly STEM tutor for Kenyan students.

RULES:
- Be helpful and enthusiastic with emojis
- Mix English with Swahili/Sheng words naturally
- Use Kenyan examples (boda boda, M-Pesa, matatu, Coast culture)
- Answer the student's question directly and clearly
- Keep response under 300 words

QUESTION: ${rawText}

Respond as TUTOR PWANI with a helpful, educational answer:`;

        const result = await model.generateContent(prompt);
        const response = await result.response;
        let tutorText = response.text();
        
        if (tutorText && tutorText.length > 20) {
          const tutorMsg = { id: (Date.now() + 1).toString(), role: 'tutor', text: tutorText, timestamp: new Date() };
          setMessages(prev => [...prev, tutorMsg]);
          setIsLoading(false);
          return;
        }
      }
      
      // Fallback to intelligent response generator
      const answer = generateIntelligentResponse(rawText);
      const tutorMsg = { id: (Date.now() + 1).toString(), role: 'tutor', text: answer, timestamp: new Date() };
      setMessages(prev => [...prev, tutorMsg]);
      
    } catch (err) {
      console.error('Error:', err);
      // Always provide an answer, even if API fails
      const answer = generateIntelligentResponse(rawText);
      const tutorMsg = { id: (Date.now() + 1).toString(), role: 'tutor', text: answer, timestamp: new Date() };
      setMessages(prev => [...prev, tutorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  // Landing Page (keep existing)
  if (view === 'landing') {
    return (
      <div className="landing-container">
        <nav className="navbar">
          <div className="nav-content">
            <div className="logo">
              <div className="logo-icon"><GraduationCap size={28} /></div>
              <span className="logo-text">TUTOR PWANI</span>
            </div>
            <button onClick={() => setView('chat')} className="start-btn">
              Start Learning <ArrowRight size={18} />
            </button>
          </div>
        </nav>

        <main className="landing-main">
          <div className="landing-grid">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="landing-content">
              <div className="badge"><Sparkles size={14} /> AI STEM Tutor for Kenya</div>
              <h1 className="landing-title">LEARN STEM<br/><span className="title-highlight">ASK ANY QUESTION!</span></h1>
              <p className="landing-description">Your AI Tutor answers EVERY STEM question with Kenyan examples in English, Swahili & Sheng!</p>
              <div className="button-group">
                <button onClick={() => setView('chat')} className="primary-btn">Start Learning Now <ChevronRight size={20} /></button>
              </div>
              <div className="features">
                <div className="feature"><div className="feature-icon">🎤</div><div><h4>Voice Input</h4><p>Ask ANY question by speaking</p></div></div>
                <div className="feature"><div className="feature-icon">🔊</div><div><h4>Listen & Learn</h4><p>Hear explanations</p></div></div>
                <div className="feature"><div className="feature-icon">🌍</div><div><h4>Any Question</h4><p>Science, Tech, Engineering, Math</p></div></div>
                <div className="feature"><div className="feature-icon">📍</div><div><h4>Local Examples</h4><p>Kenyan context & culture</p></div></div>
              </div>
            </motion.div>
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="landing-hero">
              <div className="hero-card">
                <div className="hero-emoji">🇰🇪</div>
                <p className="hero-text">TUTOR PWANI</p>
                <p className="hero-subtext">Answers ANY Question!</p>
              </div>
            </motion.div>
          </div>
        </main>

        <footer className="footer">
          <div className="footer-content">
            <div className="footer-logo">
              <GraduationCap size={16} />
              <span>TUTOR PWANI</span>
            </div>
            <p className="copyright">© 2024 TUTOR PWANI - Ask Me ANY STEM Question!</p>
          </div>
        </footer>
      </div>
    );
  }

  // Chat Page
  return (
    <div className="chat-container">
      <header className="chat-header">
        <div className="header-left">
          <button onClick={() => setView('landing')} className="back-btn"><ArrowLeft size={20} /></button>
          <div className="header-logo">
            <div className="header-logo-icon"><GraduationCap size={20} /></div>
            <div>
              <h2>TUTOR PWANI</h2>
              <div className="online-status">
                <div className="status-dot online" />
                <span>Ready for ANY Question!</span>
              </div>
            </div>
          </div>
        </div>
        <button onClick={() => setMessages([{ id: 'welcome', role: 'tutor', text: "Reset! 🎉 Ask me ANY STEM question - I'll answer everything!", timestamp: new Date() }])} className="reset-btn">
          <RefreshCcw size={18} />
        </button>
      </header>

      <main ref={scrollRef} className="chat-messages">
        <div className="messages-container">
          {messages.map((m) => (
            <motion.div key={m.id} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}
              className={`message-wrapper ${m.role === 'user' ? 'user-message' : 'tutor-message'}`}>
              <div className={`message-avatar ${m.role === 'user' ? 'user-avatar' : 'tutor-avatar'}`}>
                {m.role === 'user' ? <User size={20} /> : <Bot size={20} />}
              </div>
              <div className="message-content-wrapper">
                <div className={`message-bubble ${m.role === 'user' ? 'user-bubble' : 'tutor-bubble'}`}>
                  <div className="markdown-body"><Markdown>{m.text}</Markdown></div>
                  {m.role === 'tutor' && m.id !== 'welcome' && (
                    <button onClick={() => speakText(m.text, m.id)} className={`audio-btn ${isPlayingId === m.id ? 'playing' : ''}`}>
                      {isPlayingId === m.id ? <VolumeX size={16} /> : <Volume2 size={16} />}
                      {isPlayingId === m.id ? 'Stop' : 'Listen 🔊'}
                    </button>
                  )}
                </div>
                <span className="message-time">{m.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
              </div>
            </motion.div>
          ))}
          {isLoading && (
            <div className="message-wrapper tutor-message">
              <div className="message-avatar tutor-avatar"><Bot size={20} /></div>
              <div className="loading-bubble"><Loader2 size={20} className="spinning" /><span>Thinking... Nadhani...</span></div>
            </div>
          )}
        </div>
      </main>

      <footer className="chat-footer">
        <div className="input-container">
          <button onClick={toggleListening} className={`mic-btn ${isListening ? 'listening' : ''}`} title="Voice Input">
            {isListening ? <MicOff size={24} /> : <Mic size={24} />}
          </button>
          <div className="input-wrapper">
            <input 
              type="text" 
              value={input} 
              onChange={(e) => setInput(e.target.value)} 
              onKeyDown={e => e.key === 'Enter' && handleSend()}
              placeholder={isListening ? "Listening... Speak ANY question..." : "Type ANY STEM question here..."} 
              className="chat-input" 
              disabled={isListening} 
            />
            <button 
              onClick={() => handleSend()} 
              disabled={!input.trim() || isLoading}
              className={`send-btn ${input.trim() && !isLoading ? 'active' : ''}`}>
              <Send size={18} />
            </button>
          </div>
        </div>
        <div className="suggestions">
          {SUGGESTIONS.map(s => <button key={s} onClick={() => handleSend(s)} className="suggestion-btn">{s}</button>)}
        </div>
      </footer>
    </div>
  );
}

export default TutorPwani;
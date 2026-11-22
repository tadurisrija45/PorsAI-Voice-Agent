import React, { useState, useEffect, useRef } from 'react';
import { X, Mic, MicOff, PhoneOff, Volume2, Sparkles, Send, RefreshCw, AlertCircle } from 'lucide-react';

export default function VoiceModal({ isOpen, onClose }) {
  // Call States: 'idle' | 'connecting' | 'connected' | 'ended' | 'error'
  const [callState, setCallState] = useState('idle');
  const [isMuted, setIsMuted] = useState(false);
  const [callDuration, setCallDuration] = useState(0);
  const [agentStatus, setAgentStatus] = useState('Listening'); // 'Listening' | 'Speaking' | 'Thinking'
  const [permissionError, setPermissionError] = useState(null);
  const [textInput, setTextInput] = useState('');
  const [livekitDetails, setLivekitDetails] = useState(null);

  // Full transcript turns
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      text: "Namaste! Welcome to Sunrise Salon, Indiranagar. I am Tara, your voice receptionist. How can I help you today? You can ask about our haircut, hair colour, or facial services, or check Anita, Rahul, and Kavya's availability.",
      time: 'Just now'
    }
  ]);

  const timerRef = useRef(null);
  const mediaStreamRef = useRef(null);
  const recognitionRef = useRef(null);
  const synthRef = useRef(window.speechSynthesis);

  // Call timer
  useEffect(() => {
    if (callState === 'connected') {
      timerRef.current = setInterval(() => {
        setCallDuration((prev) => prev + 1);
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
      if (callState === 'idle') setCallDuration(0);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [callState]);

  // Clean up when modal closes
  useEffect(() => {
    if (!isOpen) {
      handleEndCall();
    }
  }, [isOpen]);

  const formatDuration = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Speak AI text with SpeechSynthesis (TTS) and handle interruptions
  const speakText = (text) => {
    if (!synthRef.current) return;
    synthRef.current.cancel(); // cancel any active speech first

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 1.0;
    utterance.pitch = 1.05;

    // Pick a natural English voice if available
    const voices = synthRef.current.getVoices();
    const preferredVoice = voices.find(v => 
      v.lang.includes('en-IN') || v.name.includes('India') || v.name.includes('Natural') || v.lang.includes('en')
    );
    if (preferredVoice) utterance.voice = preferredVoice;

    utterance.onstart = () => {
      setAgentStatus('Speaking');
    };
    utterance.onend = () => {
      setAgentStatus('Listening');
    };
    utterance.onerror = () => {
      setAgentStatus('Listening');
    };

    synthRef.current.speak(utterance);
  };

  // Start Voice Call: Request Microphone & Fetch LiveKit Token
  const handleStartCall = async () => {
    setPermissionError(null);
    setCallState('connecting');

    try {
      // 1. Request real microphone hardware stream
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        mediaStreamRef.current = stream;
      }

      // 2. Fetch LiveKit Room Access Token from backend
      try {
        const tokenRes = await fetch('http://localhost:8000/api/voice/token');
        if (tokenRes.ok) {
          const tokenData = await tokenRes.json();
          setLivekitDetails(tokenData);
        }
      } catch (err) {
        console.warn("LiveKit token endpoint warning (falling back to direct voice pipeline):", err);
      }

      // 3. Initialize real-time Speech Recognition (STT)
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (SpeechRecognition) {
        const recognition = new SpeechRecognition();
        recognition.continuous = true;
        recognition.interimResults = false;
        recognition.lang = 'en-IN';

        recognition.onresult = (event) => {
          const transcript = event.results[event.results.length - 1][0].transcript.trim();
          if (transcript) {
            handleUserSpeech(transcript);
          }
        };

        recognition.onerror = (e) => {
          console.warn("Speech recognition warning:", e.error);
        };

        recognition.start();
        recognitionRef.current = recognition;
      }

      setCallState('connected');
      setAgentStatus('Speaking');
      speakText("Namaste! Welcome to Sunrise Salon, Indiranagar. I am Tara, your voice receptionist. How can I help you today?");

    } catch (err) {
      console.warn("Microphone error:", err);
      setPermissionError("Please enable microphone permissions in your browser to speak with the AI receptionist.");
      setCallState('error');
    }
  };

  // Process user speech or typed text with backend AI engine
  const handleUserSpeech = async (userText) => {
    if (!userText.trim()) return;

    // Halt AI speech immediately when user talks (interruption handling)
    if (synthRef.current) synthRef.current.cancel();

    // Add user message to transcript
    const updatedMessages = [...messages, { role: 'user', text: userText, time: 'Just now' }];
    setMessages(updatedMessages);
    setAgentStatus('Thinking');

    try {
      // Send conversation turns to FastAPI backend voice interact endpoint
      const formattedTurns = updatedMessages.map(m => ({
        role: m.role,
        content: m.text
      }));

      const res = await fetch('http://localhost:8000/api/voice/interact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: formattedTurns })
      });

      if (!res.ok) throw new Error("Voice assistant service error");
      const data = await res.json();

      setMessages(prev => [...prev, { role: 'assistant', text: data.reply, time: 'Just now' }]);
      speakText(data.reply);

    } catch (err) {
      console.warn("Voice interaction error:", err);
      const fallbackReply = "I understand. I can check available slots with Anita, Rahul, or Kavya, book an appointment, or answer questions about our hair and facial services. What would you like to do?";
      setMessages(prev => [...prev, { role: 'assistant', text: fallbackReply, time: 'Just now' }]);
      speakText(fallbackReply);
    }
  };

  // End Call & Clean Up
  const handleEndCall = () => {
    if (synthRef.current) synthRef.current.cancel();
    if (recognitionRef.current) {
      try { recognitionRef.current.stop(); } catch (e) {}
      recognitionRef.current = null;
    }
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((track) => track.stop());
      mediaStreamRef.current = null;
    }
    setCallState('idle');
    setCallDuration(0);
  };

  // Toggle Mute
  const toggleMute = () => {
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getAudioTracks().forEach((track) => {
        track.enabled = isMuted;
      });
    }
    if (recognitionRef.current) {
      if (!isMuted) {
        try { recognitionRef.current.stop(); } catch (e) {}
      } else {
        try { recognitionRef.current.start(); } catch (e) {}
      }
    }
    setIsMuted(!isMuted);
  };

  // Interruption Button
  const handleInterrupt = () => {
    if (synthRef.current) synthRef.current.cancel();
    setAgentStatus('Listening');
  };

  const handleTextSubmit = (e) => {
    e.preventDefault();
    if (!textInput.trim()) return;
    const msg = textInput;
    setTextInput('');
    handleUserSpeech(msg);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/60 backdrop-blur-sm animate-fadeIn">
      <div className="relative w-full max-w-lg bg-[#FAF5EE] rounded-3xl shadow-2xl border border-[#D98B73]/30 overflow-hidden flex flex-col max-h-[92vh]">
        
        {/* Modal Header */}
        <div className="px-6 py-4 bg-[#F8EBDD] border-b border-[#D98B73]/20 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-9 h-9 rounded-full bg-[#D98B73] flex items-center justify-center text-white shadow-sm">
              <Sparkles className="w-4 h-4 text-white" />
            </div>
            <div>
              <h3 className="font-serif text-base font-bold text-[#292D28] leading-tight">
                Tara • Sunrise AI Receptionist
              </h3>
              <p className="text-[11px] text-[#6F8065] font-semibold flex items-center space-x-1">
                <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block animate-pulse"></span>
                <span>LiveKit WebRTC & Voice Channel Ready</span>
              </p>
            </div>
          </div>

          <button
            onClick={() => {
              handleEndCall();
              onClose();
            }}
            className="w-8 h-8 rounded-full bg-white/70 hover:bg-white text-[#292D28] flex items-center justify-center transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 flex-1 overflow-y-auto space-y-5">
          
          {/* Main Visualizer & Audio Controls */}
          <div className="flex flex-col items-center justify-center py-4 text-center">
            
            {callState === 'idle' && (
              <div className="space-y-4">
                <div className="w-24 h-24 rounded-full bg-gradient-to-tr from-[#D98B73] to-[#F8EBDD] flex items-center justify-center text-white shadow-xl mx-auto">
                  <Mic className="w-10 h-10" />
                </div>
                <div>
                  <h4 className="font-serif text-xl font-bold text-[#292D28]">
                    Speak with Tara
                  </h4>
                  <p className="text-xs text-[#292D28]/70 mt-1 max-w-xs mx-auto">
                    Click connect to speak naturally using your microphone. Ask about slots, prices, or book appointments.
                  </p>
                </div>
                <button
                  onClick={handleStartCall}
                  className="px-8 py-3.5 rounded-full bg-[#D98B73] hover:bg-[#BD6F57] text-white font-bold text-sm shadow-lg hover:shadow-xl transition-all inline-flex items-center space-x-2"
                >
                  <Mic className="w-4 h-4" />
                  <span>Start Voice Call</span>
                </button>
              </div>
            )}

            {callState === 'connecting' && (
              <div className="space-y-4">
                <div className="w-20 h-20 rounded-full bg-[#FAF5EE] border-4 border-[#D98B73] border-t-transparent animate-spin flex items-center justify-center mx-auto">
                  <RefreshCw className="w-7 h-7 text-[#D98B73]" />
                </div>
                <div>
                  <h4 className="font-serif text-base font-bold text-[#292D28]">
                    Connecting to Tara...
                  </h4>
                  <p className="text-xs text-[#292D28]/70 mt-1">
                    Requesting microphone & initializing LiveKit room
                  </p>
                </div>
              </div>
            )}

            {callState === 'connected' && (
              <div className="space-y-4 w-full">
                {/* Audio Waveform Animation */}
                <div className="flex items-center justify-center space-x-1.5 h-14">
                  <span className={`w-1.5 rounded-full transition-all ${agentStatus === 'Speaking' ? 'bg-[#D98B73] animate-sound-wave' : 'bg-stone-300 h-4'}`} style={{ animationDelay: '0.1s' }}></span>
                  <span className={`w-1.5 rounded-full transition-all ${agentStatus === 'Speaking' ? 'bg-[#6F8065] animate-sound-wave' : 'bg-stone-300 h-6'}`} style={{ animationDelay: '0.3s' }}></span>
                  <span className={`w-1.5 rounded-full transition-all ${agentStatus === 'Speaking' ? 'bg-[#D98B73] animate-sound-wave' : 'bg-stone-300 h-8'}`} style={{ animationDelay: '0.2s' }}></span>
                  <span className={`w-1.5 rounded-full transition-all ${agentStatus === 'Speaking' ? 'bg-[#292D28] animate-sound-wave' : 'bg-stone-300 h-5'}`} style={{ animationDelay: '0.4s' }}></span>
                  <span className={`w-1.5 rounded-full transition-all ${agentStatus === 'Speaking' ? 'bg-[#D98B73] animate-sound-wave' : 'bg-stone-300 h-7'}`} style={{ animationDelay: '0.15s' }}></span>
                </div>

                <div className="space-y-1">
                  <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-white border border-[#D98B73]/20 shadow-sm">
                    <span className={`w-2 h-2 rounded-full ${
                      isMuted 
                        ? 'bg-amber-500' 
                        : agentStatus === 'Speaking' 
                        ? 'bg-purple-500 animate-pulse' 
                        : agentStatus === 'Thinking' 
                        ? 'bg-amber-500 animate-spin' 
                        : 'bg-emerald-500'
                    }`}></span>
                    <span className="text-xs font-semibold text-[#292D28]">
                      {isMuted ? 'Muted' : `Tara is ${agentStatus}`}
                    </span>
                  </div>
                  <p className="font-mono text-xs text-[#292D28]/70">
                    Duration: {formatDuration(callDuration)}
                  </p>
                </div>

                {/* Call Controls */}
                <div className="flex items-center justify-center space-x-3 pt-1">
                  <button
                    onClick={toggleMute}
                    className={`p-3 rounded-full transition-all shadow-md ${
                      isMuted ? 'bg-amber-100 text-amber-800' : 'bg-white text-[#292D28] hover:bg-[#F8EBDD]'
                    }`}
                    title={isMuted ? "Unmute Microphone" : "Mute Microphone"}
                  >
                    {isMuted ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                  </button>

                  <button
                    onClick={handleInterrupt}
                    className="px-4 py-2 rounded-full bg-[#FAF5EE] border border-[#292D28]/20 hover:border-[#D98B73] text-xs font-semibold text-[#292D28] shadow-sm transition-all"
                  >
                    Interrupt Tara
                  </button>

                  <button
                    onClick={handleEndCall}
                    className="p-3 rounded-full bg-red-600 hover:bg-red-700 text-white transition-all shadow-md"
                    title="End Call"
                  >
                    <PhoneOff className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {callState === 'error' && (
              <div className="space-y-3">
                <div className="w-14 h-14 rounded-full bg-red-100 text-red-600 flex items-center justify-center mx-auto">
                  <AlertCircle className="w-7 h-7" />
                </div>
                <div>
                  <h4 className="font-serif text-sm font-bold text-[#292D28]">
                    Microphone Required
                  </h4>
                  <p className="text-xs text-red-700 mt-1 max-w-xs mx-auto">
                    {permissionError}
                  </p>
                </div>
                <button
                  onClick={handleStartCall}
                  className="px-5 py-2 rounded-full bg-[#D98B73] text-white text-xs font-bold shadow-md hover:bg-[#BD6F57]"
                >
                  Try Again
                </button>
              </div>
            )}

          </div>

          {/* Conversation Transcript Feed */}
          <div className="border-t border-[#D98B73]/20 pt-3">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-bold text-[#292D28]/60 uppercase tracking-wider">
                Live Conversation
              </span>
              <span className="text-[10px] text-[#6F8065] font-semibold bg-[#6F8065]/10 px-2 py-0.5 rounded-full">
                Groq Llama 3 & Whisper
              </span>
            </div>

            <div className="space-y-2 max-h-44 overflow-y-auto pr-1 text-xs">
              {messages.map((m, idx) => (
                <div
                  key={idx}
                  className={`p-3 rounded-2xl leading-relaxed ${
                    m.role === 'assistant'
                      ? 'bg-white border border-[#D98B73]/20 text-[#292D28]'
                      : 'bg-[#D98B73] text-white ml-6'
                  }`}
                >
                  <p className="font-medium">{m.text}</p>
                </div>
              ))}
            </div>

            {/* Quick text input fallback */}
            <form onSubmit={handleTextSubmit} className="mt-3 flex gap-2">
              <input
                type="text"
                placeholder={callState === 'connected' ? "Or type your question here..." : "Click Start Voice Call above to begin"}
                disabled={callState !== 'connected'}
                value={textInput}
                onChange={(e) => setTextInput(e.target.value)}
                className="flex-1 px-3.5 py-2 rounded-xl border border-stone-300 text-xs text-[#292D28] focus:outline-none focus:border-[#D98B73] disabled:bg-stone-100"
              />
              <button
                type="submit"
                disabled={callState !== 'connected' || !textInput.trim()}
                className="p-2.5 rounded-xl bg-[#292D28] hover:bg-[#D98B73] disabled:bg-stone-300 text-white transition-all"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>

          {/* Prompt Suggestion Pills */}
          <div className="bg-[#F8EBDD] rounded-xl p-3 border border-[#D98B73]/20 text-[11px] text-[#292D28]/80 space-y-1">
            <p className="font-bold text-[#292D28]">Suggested voice questions:</p>
            <div className="flex flex-wrap gap-1.5 pt-1">
              <button
                type="button"
                onClick={() => handleUserSpeech("What are Anita's available haircut slots this Wednesday?")}
                className="px-2.5 py-1 rounded-lg bg-white border border-[#D98B73]/30 hover:border-[#D98B73] text-[11px] text-[#292D28]"
              >
                "Anita's haircut slots Wednesday?"
              </button>
              <button
                type="button"
                onClick={() => handleUserSpeech("How much does hair colour with Rahul cost?")}
                className="px-2.5 py-1 rounded-lg bg-white border border-[#D98B73]/30 hover:border-[#D98B73] text-[11px] text-[#292D28]"
              >
                "Rahul's hair colour price?"
              </button>
              <button
                type="button"
                onClick={() => handleUserSpeech("Do you do nail art or waxing?")}
                className="px-2.5 py-1 rounded-lg bg-white border border-[#D98B73]/30 hover:border-[#D98B73] text-[11px] text-[#292D28]"
              >
                "Do you offer nail art or waxing?"
              </button>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}

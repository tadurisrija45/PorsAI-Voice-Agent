import React, { useState, useEffect, useRef } from 'react';
import { 
  Mic, MicOff, PhoneOff, Volume2, Sparkles, Send, RefreshCw, 
  AlertCircle, CheckCircle2, Calendar, User, Clock, ShieldAlert, Info, Activity
} from 'lucide-react';
import { Room, RoomEvent, Track } from 'livekit-client';
import PageHeader from '../components/PageHeader';
import { salonApi } from '../services/api';
import { SALON_INFO, STYLISTS, SERVICES } from '../data/salonData';

export default function VoiceReceptionistPage() {
  // Voice interaction states: 'idle' | 'listening' | 'thinking' | 'speaking'
  const [callState, setCallState] = useState('idle');
  const [isMuted, setIsMuted] = useState(false);
  const [micPermission, setMicPermission] = useState('prompt'); // 'prompt' | 'granted' | 'denied'
  const [textInput, setTextInput] = useState('');
  const [detectedAppointment, setDetectedAppointment] = useState(null);
  const [callDuration, setCallDuration] = useState(0);

  // LiveKit WebRTC Room reference
  const roomRef = useRef(null);

  // Conversation transcript history
  const [transcript, setTranscript] = useState([
    {
      sender: 'tara',
      text: "Namaste! I'm Tara, your receptionist at Sunrise Salon. How can I assist you with your appointment or stylist questions today?",
      time: "Just now"
    }
  ]);

  const transcriptEndRef = useRef(null);

  useEffect(() => {
    transcriptEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [transcript, callState]);

  // Track call duration when connected
  useEffect(() => {
    let interval;
    if (callState !== 'idle') {
      interval = setInterval(() => {
        setCallDuration(d => d + 1);
      }, 1000);
    } else {
      setCallDuration(0);
    }
    return () => clearInterval(interval);
  }, [callState]);

  const formatDuration = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const cleanupAudioElements = () => {
    document.querySelectorAll('[id^="livekit-audio-"]').forEach(el => el.remove());
  };

  // Clean disconnect helper that avoids duplicate "Call ended" logs
  const disconnectCall = async (userInitiated = false) => {
    const activeRoom = roomRef.current;
    roomRef.current = null;
    if (activeRoom) {
      try {
        await activeRoom.localParticipant?.setMicrophoneEnabled(false);
        await activeRoom.disconnect();
      } catch (e) {
        console.warn("Disconnect note:", e);
      }
    }
    cleanupAudioElements();
    setCallState('idle');
    setIsMuted(false);
    if (userInitiated) {
      addTranscript('system', "Call ended.");
    }
  };

  // Clean up LiveKit room on unmount
  useEffect(() => {
    return () => {
      disconnectCall(false);
    };
  }, []);

  // Request or toggle microphone session with real LiveKit Cloud WebRTC
  const handleToggleCall = async () => {
    if (callState === 'idle') {
      setCallState('thinking');
      addTranscript('system', "Requesting microphone permission & initiating LiveKit WebRTC session...");
      
      try {
        // 1. Request microphone permission
        let stream;
        try {
          stream = await navigator.mediaDevices.getUserMedia({ audio: true });
          setMicPermission('granted');
        } catch (permErr) {
          console.warn('Microphone permission denied:', permErr);
          setMicPermission('denied');
          setCallState('idle');
          addTranscript('system', "Microphone access was denied. Please allow microphone permissions in your browser to speak with Tara.");
          return;
        }

        // 2. Fetch authenticated LiveKit session token from backend
        addTranscript('system', "Connecting to LiveKit Cloud session...");
        const sessionData = await salonApi.getVoiceSession('sunrise-salon-reception');
        
        if (!sessionData.livekit_configured || !sessionData.token || !sessionData.server_url) {
          addTranscript('system', sessionData.message || "LiveKit session could not be established. Check backend credentials.");
          stream.getTracks().forEach(t => t.stop());
          setCallState('idle');
          return;
        }

        // 3. Initialize LiveKit Room
        const room = new Room({
          adaptiveStream: true,
          dynacast: true,
          audioCaptureDefaults: {
            autoGainControl: true,
            echoCancellation: true,
            noiseSuppression: true,
          }
        });

        // 4. Handle Incoming Audio from Agent (Tara)
        room.on(RoomEvent.TrackSubscribed, (track, publication, participant) => {
          if (track.kind === Track.Kind.Audio) {
            const el = track.attach();
            el.id = `livekit-audio-${participant.identity}`;
            document.body.appendChild(el);
            addTranscript('system', "Connected to Tara's audio output stream.");
          }
        });

        room.on(RoomEvent.TrackUnsubscribed, (track) => {
          track.detach().forEach(el => el.remove());
        });

        // 5. Active Speakers State Handling
        room.on(RoomEvent.ActiveSpeakersChanged, (speakers) => {
          const isAgentSpeaking = speakers.some(s => !s.isLocal);
          const isUserSpeaking = speakers.some(s => s.isLocal);
          if (isAgentSpeaking) {
            setCallState('speaking');
          } else if (isUserSpeaking) {
            setCallState('listening');
          }
        });

        // 6. Data channel for transcript and state updates from agent
        room.on(RoomEvent.DataReceived, (payload) => {
          try {
            const str = new TextDecoder().decode(payload);
            const data = JSON.parse(str);
            if (data.type === 'state' && data.state) {
              setCallState(data.state);
            } else if (data.type === 'tool_call' && data.name) {
              addTranscript('system', `Tara checking salon database (${data.name})...`);
            } else if (data.text) {
              addTranscript(data.role || 'tara', data.text);
            }
          } catch (err) {
            console.debug("Data parse note:", err);
          }
        });

        // 7. Disconnection cleanup (handles unexpected server-side disconnect)
        room.on(RoomEvent.Disconnected, () => {
          if (roomRef.current) {
            roomRef.current = null;
            cleanupAudioElements();
            setCallState('idle');
            setIsMuted(false);
            addTranscript('system', "LiveKit voice call ended.");
          }
        });

        // 8. Connect room and publish microphone track
        await room.connect(sessionData.server_url, sessionData.token);
        
        // Stop the initial probe stream before LiveKit takes over capture
        stream.getTracks().forEach(t => t.stop());
        
        await room.localParticipant.setMicrophoneEnabled(true);
        roomRef.current = room;

        setCallState('listening');
        addTranscript('system', "LiveKit WebRTC audio session active. Tara is listening!");

      } catch (err) {
        console.error("LiveKit connection error:", err);
        setCallState('idle');
        addTranscript('system', `WebRTC connection note: ${err.message || 'Unable to establish LiveKit session'}.`);
      }

    } else {
      // Disconnect cleanly when user clicks End Call
      await disconnectCall(true);
    }
  };

  const handleToggleMute = async () => {
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    if (roomRef.current && roomRef.current.localParticipant) {
      await roomRef.current.localParticipant.setMicrophoneEnabled(!nextMuted);
    }
  };

  const addTranscript = (sender, text) => {
    setTranscript(prev => [
      ...prev,
      {
        sender,
        text,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }
    ]);
  };

  // Handle customer text query over LiveKit WebRTC data channel
  const handleSendQuery = async (e) => {
    e?.preventDefault();
    if (!textInput.trim()) return;

    const query = textInput.trim();
    setTextInput('');
    addTranscript('user', query);

    // If connected to LiveKit room, send user_text to Tara over data channel
    if (roomRef.current && roomRef.current.state === 'connected') {
      try {
        setCallState('thinking');
        const payload = JSON.stringify({ type: 'user_text', text: query });
        await roomRef.current.localParticipant.publishData(
          new TextEncoder().encode(payload),
          { reliable: true }
        );
      } catch (err) {
        console.warn("Failed to send message over data channel:", err);
        addTranscript('system', "Failed to send text to Tara. Please try speaking or reconnecting.");
      }
    } else {
      // If voice call is not started yet, prompt user to connect
      addTranscript('system', "Click 'Click to Start Talking' or the microphone icon to connect with Tara and hear her voice.");
    }
  };

  return (
    <div className="bg-[#FAF5EE] min-h-screen pb-20">
      
      <PageHeader
        title="AI Voice Receptionist – Tara"
        subtitle="Speak naturally with Tara to check real-time stylist availability, explore treatments, and effortlessly manage appointments."
        breadcrumb="AI Receptionist"
        badge="Real-Time Voice Assistant"
      />

      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        
        {/* Active WebRTC Voice Connection Status Banner */}
        <div className="mb-8 p-4 sm:p-5 rounded-2xl bg-[#F8EBDD] border border-[#D98B73]/30 flex items-start gap-3.5 shadow-sm">
          <Info className="w-5 h-5 text-[#D98B73] mt-0.5 flex-shrink-0" />
          <div className="text-xs sm:text-sm text-[#292D28]/85 leading-relaxed">
            <strong className="text-[#292D28] font-semibold">Active WebRTC Voice Pipeline:</strong> Real-time microphone capture with Silero VAD, Google Gemini 2.5 Flash conversational reasoning, Edge-TTS audio playback, and SQLite database function calling.
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* LEFT: VOICE CONSOLE & WAVEFORM (Col 5) */}
          <div className="lg:col-span-5 space-y-6">
            
            {/* Main Interactive Mic Card */}
            <div className="bg-white rounded-3xl p-8 shadow-sm border border-[#D98B73]/20 text-center relative overflow-hidden">
              
              {/* Status Header with Call Duration */}
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold mb-6 transition-colors duration-300"
                style={{
                  backgroundColor: 
                    callState === 'listening' ? '#6F806520' :
                    callState === 'thinking' ? '#D98B7320' :
                    callState === 'speaking' ? '#292D2815' : '#F8EBDD',
                  color:
                    callState === 'listening' ? '#6F8065' :
                    callState === 'thinking' ? '#D98B73' :
                    callState === 'speaking' ? '#292D28' : '#292D28/70'
                }}
              >
                <span className={`w-2 h-2 rounded-full ${
                  callState === 'listening' ? 'bg-[#6F8065] animate-ping' :
                  callState === 'thinking' ? 'bg-[#D98B73] animate-pulse' :
                  callState === 'speaking' ? 'bg-[#292D28] animate-bounce' : 'bg-gray-400'
                }`} />
                <span className="uppercase tracking-wider">
                  {callState === 'idle' && "Tara On Standby"}
                  {callState === 'listening' && `Listening to You... (${formatDuration(callDuration)})`}
                  {callState === 'thinking' && `Tara is Processing... (${formatDuration(callDuration)})`}
                  {callState === 'speaking' && `Tara Speaking... (${formatDuration(callDuration)})`}
                </span>
              </div>

              {/* Large Animated Microphone Visualizer */}
              <div className="relative my-8 flex items-center justify-center">
                {/* Concentric Pulse Rings */}
                {callState !== 'idle' && (
                  <>
                    <div className="absolute w-44 h-44 rounded-full border border-[#D98B73]/30 animate-ping opacity-40"></div>
                    <div className="absolute w-36 h-36 rounded-full bg-[#D98B73]/10 animate-pulse"></div>
                  </>
                )}

                <button
                  onClick={handleToggleCall}
                  className={`relative z-10 w-28 h-28 rounded-full flex items-center justify-center text-white shadow-2xl transition-all duration-300 focus:outline-none focus:ring-4 focus:ring-[#D98B73]/40 ${
                    callState === 'idle' 
                      ? 'bg-gradient-to-tr from-[#D98B73] to-[#B86851] hover:scale-105' 
                      : callState === 'listening'
                      ? 'bg-[#6F8065] ring-8 ring-[#6F8065]/20 scale-105'
                      : callState === 'thinking'
                      ? 'bg-[#D98B73] ring-8 ring-[#D98B73]/20 animate-pulse'
                      : 'bg-[#292D28] ring-8 ring-[#292D28]/20'
                  }`}
                  aria-label={callState === 'idle' ? "Start voice conversation with Tara" : "End voice conversation"}
                >
                  {callState === 'idle' ? (
                    <Mic className="w-10 h-10" />
                  ) : isMuted ? (
                    <MicOff className="w-10 h-10 text-rose-300" />
                  ) : (
                    <Mic className="w-10 h-10" />
                  )}
                </button>
              </div>

              {/* Live Audio Waveform Animation Bars */}
              <div className="h-12 flex items-center justify-center gap-1.5 my-4 px-8">
                {[12, 28, 44, 18, 36, 52, 24, 40, 16, 48, 32, 20, 38, 14, 30].map((h, i) => (
                  <span
                    key={i}
                    className="w-1.5 rounded-full bg-[#D98B73] transition-all duration-200"
                    style={{
                      height: callState === 'listening' || callState === 'speaking' 
                        ? `${Math.max(8, (h * (i % 3 + 1)) % 48)}px` 
                        : '6px',
                      opacity: callState === 'idle' ? 0.3 : 0.85
                    }}
                  />
                ))}
              </div>

              {/* Action & Mute Controls */}
              <div className="flex items-center justify-center gap-4 pt-4 border-t border-[#F8EBDD]">
                {callState !== 'idle' ? (
                  <>
                    <button
                      onClick={handleToggleMute}
                      className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold border transition-all ${
                        isMuted
                          ? 'bg-rose-100 text-rose-700 border-rose-300'
                          : 'bg-[#FAF5EE] text-[#292D28] border-[#D98B73]/30 hover:bg-[#D98B73]/10'
                      }`}
                    >
                      {isMuted ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
                      {isMuted ? "Unmute" : "Mute"}
                    </button>

                    <button
                      onClick={handleToggleCall}
                      className="flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold bg-rose-600 text-white hover:bg-rose-700 shadow transition-all"
                    >
                      <PhoneOff className="w-3.5 h-3.5" />
                      End Call
                    </button>
                  </>
                ) : (
                  <button
                    onClick={handleToggleCall}
                    className="flex items-center gap-2 px-6 py-2.5 rounded-full text-xs font-semibold uppercase tracking-wider bg-[#6F8065] text-white hover:bg-[#52614B] shadow transition-all"
                  >
                    <Mic className="w-3.5 h-3.5" />
                    Click to Start Talking
                  </button>
                )}
              </div>

              {/* Live WebRTC Pipeline Architecture Badges */}
              <div className="mt-6 pt-4 border-t border-dashed border-[#D98B73]/20">
                <p className="text-[10px] uppercase tracking-wider text-[#292D28]/60 font-semibold mb-2 flex items-center justify-center gap-1.5">
                  <Activity className="w-3 h-3 text-[#6F8065]" />
                  Active Audio & AI Pipeline
                </p>
                <div className="flex flex-wrap justify-center gap-1.5">
                  <span className="px-2 py-0.5 text-[10px] rounded-full bg-[#FAF5EE] text-[#292D28]/80 border border-[#D98B73]/20 font-medium">
                    LiveKit Cloud WebRTC
                  </span>
                  <span className="px-2 py-0.5 text-[10px] rounded-full bg-[#FAF5EE] text-[#6F8065] border border-[#6F8065]/30 font-medium">
                    Silero VAD
                  </span>
                  <span className="px-2 py-0.5 text-[10px] rounded-full bg-[#FAF5EE] text-[#D98B73] border border-[#D98B73]/30 font-medium">
                    Gemini 2.5 Flash
                  </span>
                  <span className="px-2 py-0.5 text-[10px] rounded-full bg-[#FAF5EE] text-[#292D28]/80 border border-[#D98B73]/20 font-medium">
                    Edge-TTS
                  </span>
                </div>
              </div>

            </div>

            {/* Microphone Permission Status */}
            <div className="p-4 rounded-2xl bg-white border border-[#D98B73]/15 text-xs text-[#292D28]/75 flex items-center justify-between">
              <span className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#6F8065]" />
                Microphone Access: 
                <strong className="text-[#292D28]">
                  {micPermission === 'granted' ? 'Allowed' : micPermission === 'denied' ? 'Blocked' : 'Ready'}
                </strong>
              </span>
              <span className="text-[11px] text-[#6F8065] font-medium">Asia/Kolkata</span>
            </div>

            {/* Quick Voice Hints */}
            <div className="bg-white rounded-3xl p-6 shadow-sm border border-[#D98B73]/15 space-y-3">
              <h4 className="font-serif text-sm font-bold text-[#292D28] flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#D98B73]" />
                Things you can say to Tara:
              </h4>
              <ul className="text-xs text-[#292D28]/75 space-y-2">
                <li className="p-2 rounded-lg bg-[#FAF5EE] hover:bg-[#F8EBDD] cursor-pointer transition-colors"
                  onClick={() => { setTextInput("Is Rahul available this Thursday for Hair Colour?"); }}
                >
                  💬 "Is Rahul available this Thursday for Hair Colour?"
                </li>
                <li className="p-2 rounded-lg bg-[#FAF5EE] hover:bg-[#F8EBDD] cursor-pointer transition-colors"
                  onClick={() => { setTextInput("What are Anita's available haircut times?"); }}
                >
                  💬 "What are Anita's available haircut times?"
                </li>
                <li className="p-2 rounded-lg bg-[#FAF5EE] hover:bg-[#F8EBDD] cursor-pointer transition-colors"
                  onClick={() => { setTextInput("Can I book a facial with Kavya tomorrow morning?"); }}
                >
                  💬 "Can I book a facial with Kavya tomorrow morning?"
                </li>
                <li className="p-2 rounded-lg bg-[#FAF5EE] hover:bg-[#F8EBDD] cursor-pointer transition-colors"
                  onClick={() => { setTextInput("Are you open on Sunday?"); }}
                >
                  💬 "Are you open on Sunday?"
                </li>
              </ul>
            </div>

          </div>

          {/* RIGHT: TRANSCRIPT STREAM & DETECTED APPOINTMENT (Col 7) */}
          <div className="lg:col-span-7 space-y-6">
            
            {/* Live Conversation Transcript Panel */}
            <div className="bg-white rounded-3xl shadow-sm border border-[#D98B73]/20 flex flex-col h-[520px] overflow-hidden">
              
              {/* Header */}
              <div className="px-6 py-4 bg-[#FAF5EE] border-b border-[#D98B73]/15 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-full bg-[#6F8065] flex items-center justify-center text-white">
                    <Mic className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="font-serif text-sm font-bold text-[#292D28]">Live Conversation Transcript</h3>
                    <p className="text-[10px] text-[#6F8065] font-semibold">Tara • Senior AI Voice Receptionist</p>
                  </div>
                </div>

                <button
                  onClick={() => setTranscript([transcript[0]])}
                  className="text-xs text-[#292D28]/60 hover:text-[#D98B73] flex items-center gap-1 transition-colors"
                  title="Clear conversation"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  Clear
                </button>
              </div>

              {/* Chat Feed */}
              <div className="flex-1 p-6 overflow-y-auto space-y-4">
                {transcript.map((msg, index) => (
                  <div
                    key={index}
                    className={`flex flex-col ${
                      msg.sender === 'user'
                        ? 'items-end'
                        : msg.sender === 'system'
                        ? 'items-center'
                        : 'items-start'
                    }`}
                  >
                    {msg.sender === 'system' ? (
                      <div className="px-3 py-1 rounded-full bg-[#FAF5EE] border border-[#D98B73]/20 text-[11px] text-[#292D28]/60">
                        {msg.text}
                      </div>
                    ) : (
                      <div
                        className={`max-w-[85%] rounded-2xl p-4 shadow-sm text-sm leading-relaxed ${
                          msg.sender === 'user'
                            ? 'bg-[#D98B73] text-white rounded-tr-none'
                            : 'bg-[#FAF5EE] text-[#292D28] border border-[#D98B73]/20 rounded-tl-none font-serif'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-4 mb-1 text-[10px] opacity-75">
                          <span className="font-sans font-semibold">
                            {msg.sender === 'user' ? 'You' : 'Tara'}
                          </span>
                          <span className="font-sans">{msg.time}</span>
                        </div>
                        <p className={msg.sender === 'tara' ? 'font-serif text-base' : 'font-sans'}>
                          {msg.text}
                        </p>
                      </div>
                    )}
                  </div>
                ))}
                
                {callState === 'thinking' && (
                  <div className="flex items-center gap-2 text-xs text-[#D98B73] font-medium p-3 bg-[#FAF5EE] rounded-xl w-fit">
                    <Sparkles className="w-3.5 h-3.5 animate-spin" />
                    Tara is checking salon schedules...
                  </div>
                )}
                
                <div ref={transcriptEndRef} />
              </div>

              {/* Text Query Input */}
              <form onSubmit={handleSendQuery} className="p-4 bg-[#FAF5EE] border-t border-[#D98B73]/15 flex gap-2">
                <input
                  type="text"
                  value={textInput}
                  onChange={(e) => setTextInput(e.target.value)}
                  placeholder="Or type your request to Tara (e.g., 'What are Anita's available times?')..."
                  className="flex-1 px-4 py-2.5 rounded-full border border-[#D98B73]/30 bg-white text-sm text-[#292D28] placeholder-[#292D28]/40 focus:outline-none focus:ring-2 focus:ring-[#D98B73]/40"
                />
                <button
                  type="submit"
                  disabled={!textInput.trim()}
                  className="px-5 py-2.5 rounded-full bg-[#D98B73] hover:bg-[#B86851] disabled:opacity-50 text-white text-sm font-semibold flex items-center gap-1.5 transition-colors"
                >
                  <span>Send</span>
                  <Send className="w-3.5 h-3.5" />
                </button>
              </form>

            </div>

            {/* Detected Appointment Confirmation Panel */}
            {detectedAppointment && (
              <div className="bg-white rounded-3xl p-6 shadow-sm border border-[#6F8065]/40 animate-fadeIn">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-5 h-5 text-[#6F8065]" />
                    <h4 className="font-serif text-base font-bold text-[#292D28]">
                      Suggested Booking Details Recognized
                    </h4>
                  </div>
                  <span className="text-[10px] uppercase font-bold tracking-wider px-2.5 py-1 rounded-full bg-[#6F8065]/15 text-[#6F8065]">
                    Verified Rule
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs text-[#292D28]/80 mb-4 p-4 rounded-2xl bg-[#FAF5EE]">
                  <div>
                    <span className="text-[#6F8065] font-semibold block">Stylist:</span>
                    <strong className="text-sm text-[#292D28]">{detectedAppointment.stylist}</strong>
                  </div>
                  <div>
                    <span className="text-[#6F8065] font-semibold block">Service:</span>
                    <strong className="text-sm text-[#292D28]">{detectedAppointment.service}</strong>
                  </div>
                  <div>
                    <span className="text-[#6F8065] font-semibold block">Stylist Hours:</span>
                    <span>{detectedAppointment.suggestedDays}</span>
                  </div>
                  <div>
                    <span className="text-[#6F8065] font-semibold block">Session Duration:</span>
                    <span>{detectedAppointment.duration} (Database Enforced)</span>
                  </div>
                </div>

                <div className="flex items-center justify-end gap-3">
                  <button
                    onClick={() => setDetectedAppointment(null)}
                    className="px-4 py-2 rounded-xl text-xs font-semibold text-[#292D28]/70 hover:bg-[#FAF5EE]"
                  >
                    Dismiss
                  </button>
                  <a
                    href="/book"
                    className="px-5 py-2 rounded-xl text-xs font-semibold bg-[#D98B73] text-white hover:bg-[#B86851] shadow transition-colors"
                  >
                    Open Booking Page with these Details
                  </a>
                </div>
              </div>
            )}

          </div>

        </div>

      </div>

    </div>
  );
}
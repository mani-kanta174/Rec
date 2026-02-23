import { useState, useEffect, useRef } from 'react';
import { BrainCircuit, Mic, CheckCircle, StopCircle, Radio, Volume2, Timer } from 'lucide-react';

export default function AIInterview() {
    const [interviews, setInterviews] = useState([]);
    const [currentIndex, setCurrentIndex] = useState(0);

    const [status, setStatus] = useState('idle'); // idle, connecting, connected, listening, thinking, speaking, completed
    const [transcript, setTranscript] = useState([]); // { role: 'ai' | 'user', text: string, isPartial: boolean, id: number }
    const [evaluation, setEvaluation] = useState(null);
    const [volume, setVolume] = useState(0);
    const [timeLeft, setTimeLeft] = useState(3600); // 1 Hour (60 mins * 60 secs)

    const wsRef = useRef(null);
    const mediaRecorderRef = useRef(null);
    const audioChunksRef = useRef([]);
    const audioContextRef = useRef(null);
    const analyserRef = useRef(null);
    const animationFrameRef = useRef(null);

    const audioQueueRef = useRef([]);
    const isPlayingRef = useRef(false);
    const currentAudioRef = useRef(null);
    const partialTextRef = useRef(""); // For streaming text

    const messagesEndRef = useRef(null);

    // 1-Hour strict countdown interval
    useEffect(() => {
        let timer;
        if (status !== 'idle' && status !== 'completed' && timeLeft > 0) {
            timer = setInterval(() => {
                setTimeLeft(prev => prev - 1);
            }, 1000);
        } else if (timeLeft === 0) {
            if (wsRef.current) wsRef.current.close();
            setStatus('completed');
        }
        return () => clearInterval(timer);
    }, [status, timeLeft]);

    const formatTime = (seconds) => {
        const m = Math.floor(seconds / 60);
        const s = seconds % 60;
        return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
    };

    const streamRef = useRef(null);
    const statusRef = useRef(status);
    const lastSpokeAtRef = useRef(Date.now());
    const hasSpokenRef = useRef(false);

    useEffect(() => {
        const data = localStorage.getItem('interview_data');
        if (data && JSON.parse(data).length > 0) {
            setInterviews(JSON.parse(data));
        } else {
            // Fallback for testing without running the pipeline
            setInterviews([{
                candidate_id: 1,
                candidate_name: "Mock Candidate (John Doe)",
                round_name: "Technical Round 1"
            }]);
        }

        return () => {
            if (wsRef.current) wsRef.current.close();
            stopAudioAnalysis();
            if (currentAudioRef.current) currentAudioRef.current.pause();
        };
    }, []);

    // Auto-scroll transcript
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [transcript]);

    const listeningStartedAtRef = useRef(Date.now());

    useEffect(() => {
        statusRef.current = status;
        if (status === 'listening' && streamRef.current) {
            listeningStartedAtRef.current = Date.now();
            startRecordingTurn();
        }
    }, [status]);

    const connectWebSocket = async (candidate_id) => {
        setStatus('connecting');

        // Request Microphone Once Upfront
        try {
            if (!streamRef.current) {
                const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
                streamRef.current = stream;
                setupAudioAnalysis(stream);
            }
        } catch (err) {
            console.error("Mic access denied:", err);
            setStatus('idle');
            alert("Microphone access is required for the interview.");
            return;
        }

        const wsProtocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
        const wsUrl = import.meta.env.DEV
            ? `ws://localhost:8000/api/ws/interview/${candidate_id}`
            : `${wsProtocol}//${window.location.host}/api/ws/interview/${candidate_id}`;

        const ws = new WebSocket(wsUrl);
        wsRef.current = ws;

        ws.onopen = () => {
            console.log("WebSocket connected");
            setStatus('connected');
            ws.send(JSON.stringify({ action: "start" }));
        };

        ws.onmessage = async (event) => {
            const data = JSON.parse(event.data);

            if (data.type === "text_chunk") {
                if (statusRef.current !== 'speaking' && statusRef.current !== 'thinking') setStatus('speaking');

                partialTextRef.current += data.content;
                setTranscript(prev => {
                    const newArr = [...prev];
                    const lastMsg = newArr.length > 0 ? newArr[newArr.length - 1] : null;
                    if (lastMsg && lastMsg.role === 'ai' && lastMsg.isPartial) {
                        lastMsg.text = partialTextRef.current;
                    } else {
                        newArr.push({ role: 'ai', text: partialTextRef.current, isPartial: true, id: Date.now() });
                    }
                    return newArr;
                });
            }
            else if (data.type === "transcript") {
                setTranscript(prev => [...prev, { role: 'user', text: data.content, isPartial: false, id: Date.now() }]);
            }
            else if (data.type === "audio") {
                audioQueueRef.current.push(data.content);
                playNextAudio();
            }
            else if (data.type === "turn_complete") {
                setTranscript(prev => {
                    const newArr = [...prev];
                    const lastMsg = newArr.length > 0 ? newArr[newArr.length - 1] : null;
                    if (lastMsg && lastMsg.role === 'ai') lastMsg.isPartial = false;
                    return newArr;
                });
                partialTextRef.current = "";

                if (audioQueueRef.current.length === 0 && !isPlayingRef.current) {
                    setStatus('listening');
                }
            }
            else if (data.type === "error") {
                console.error("WS Error:", data.content);
            }
            else if (data.type === "interview_complete") {
                try {
                    const match = data.content.match(/```json\n([\s\S]*?)\n```/);
                    if (match && match[1]) {
                        const parsed = JSON.parse(match[1]);
                        setEvaluation(parsed);
                        setStatus('completed');
                        ws.close();
                    }
                } catch (e) { console.error("Could not parse final evaluation."); }
            }
        };

        ws.onclose = () => {
            console.log("WS Closed");
            if (statusRef.current !== 'completed') setStatus('idle');
        };
    };

    const playNextAudio = async () => {
        if (isPlayingRef.current || audioQueueRef.current.length === 0) return;

        isPlayingRef.current = true;
        setStatus('speaking');
        const b64 = audioQueueRef.current.shift();

        const audio = new Audio(`data:audio/mp3;base64,${b64}`);
        currentAudioRef.current = audio;

        audio.onended = () => {
            currentAudioRef.current = null;
            isPlayingRef.current = false;
            if (audioQueueRef.current.length > 0) {
                playNextAudio();
            } else {
                setStatus('listening');
            }
        };

        try {
            await audio.play();
        } catch (err) {
            console.error("Audio play failed:", err);
            isPlayingRef.current = false;
            playNextAudio();
        }
    };

    const startRecordingTurn = () => {
        if (!streamRef.current) return;
        try {
            const mediaRecorder = new MediaRecorder(streamRef.current, { mimeType: 'audio/webm' });
            mediaRecorderRef.current = mediaRecorder;
            audioChunksRef.current = [];
            hasSpokenRef.current = false; // Reset VAD flag

            mediaRecorder.ondataavailable = (e) => {
                if (e.data.size > 0) audioChunksRef.current.push(e.data);
            };

            mediaRecorder.onstop = () => {
                const blob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
                if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
                    setStatus('thinking');

                    if (!hasSpokenRef.current) {
                        // Force a strict silence payload instead of sending empty audio
                        wsRef.current.send(JSON.stringify({ action: "silence" }));
                    } else {
                        wsRef.current.send(blob);
                    }
                }
            };

            mediaRecorder.start();
        } catch (err) {
            console.error("MediaRecorder error:", err);
        }
    };

    const stopRecordingTurn = () => {
        if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
            mediaRecorderRef.current.stop();
        }
    };

    const setupAudioAnalysis = (stream) => {
        if (!audioContextRef.current) {
            audioContextRef.current = new (window.AudioContext || window.webkitAudioContext)();
        }
        analyserRef.current = audioContextRef.current.createAnalyser();
        const source = audioContextRef.current.createMediaStreamSource(stream);
        source.connect(analyserRef.current);
        analyserRef.current.fftSize = 256;
        const dataArray = new Uint8Array(analyserRef.current.frequencyBinCount);

        const updateVolume = () => {
            analyserRef.current.getByteFrequencyData(dataArray);
            let sum = 0;
            let maxVol = 0;
            for (let i = 0; i < dataArray.length; i++) {
                sum += dataArray[i];
                if (dataArray[i] > maxVol) maxVol = dataArray[i];
            }
            const avg = sum / dataArray.length;
            setVolume(avg); // Still use avg for the visual mic pulsating

            // VAD Hands-Free Logic
            if (statusRef.current === 'listening') {
                const now = Date.now();

                // Absolute Maximum Turn Length (20 seconds) - Ensures they aren't talking to a wall
                if (now - listeningStartedAtRef.current > 20000) {
                    console.log("VAD: Maximum 20-second limit reached. Auto-submitting.");
                    stopRecordingTurn();
                }
                // Did they speak loud enough to register as a human voice over background noise? (Peak Frequency Amplitude > 35/255)
                else if (maxVol > 35) {
                    lastSpokeAtRef.current = now;
                    if (!hasSpokenRef.current) console.log("VAD: Human speech detected.");
                    hasSpokenRef.current = true;
                }
                // Wait for 2.5 seconds of silence below threshold after they stop speaking to auto-submit
                else if (hasSpokenRef.current && (now - lastSpokeAtRef.current > 2500)) {
                    console.log("VAD: 2.5 seconds of silence after speaking. Auto-submitting.");
                    stopRecordingTurn();
                }
                // If they never trigger the threshold at all within 7 seconds (Absolute Silence)
                else if (!hasSpokenRef.current && (now - listeningStartedAtRef.current > 7000)) {
                    console.log("VAD: 7 seconds of absolute silence. Auto-submitting prompt to skip.");
                    stopRecordingTurn();
                }
            }

            animationFrameRef.current = requestAnimationFrame(updateVolume);
        };
        updateVolume();
    };

    const stopAudioAnalysis = () => {
        if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
        if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
            audioContextRef.current.close();
        }
        setVolume(0);
        if (streamRef.current) {
            streamRef.current.getTracks().forEach(t => t.stop());
            streamRef.current = null;
        }
    };

    if (interviews.length === 0) {
        return (
            <div style={{ textAlign: 'center', padding: '4rem', color: 'var(--text-muted)' }}>
                <h2>No Interviews Available</h2>
                <p>Please run the Discovery and Matching engine first.</p>
            </div>
        );
    }

    const currentInterview = interviews[currentIndex];

    if (status === 'idle') {
        return (
            <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', backgroundColor: '#f9fafb', padding: '2rem', alignItems: 'center', justifyContent: 'center' }}>
                <div className="card" style={{ maxWidth: '600px', width: '100%', textAlign: 'center', padding: '4rem 2rem' }}>
                    <div style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#eef2ff', color: '#4f46e5', padding: '1.5rem', borderRadius: '50%', marginBottom: '1.5rem' }}>
                        <Radio size={48} />
                    </div>
                    <h1 style={{ fontSize: '2.5rem', fontWeight: 800, color: '#111827', margin: '0 0 1rem 0' }}>AI Voice Interview</h1>
                    <p style={{ fontSize: '1.1rem', color: '#6b7280', margin: '0 0 3rem 0' }}>
                        Welcome, {currentInterview.candidate_name}.
                        <br /><br />
                        This is a real-time conversational technical interview, powered by ChatGPT Voice.
                        Please ensure your microphone and speakers are working.
                    </p>
                    <button
                        onClick={() => connectWebSocket(currentInterview.candidate_id || 1)}
                        className="btn-primary"
                        style={{ padding: '1rem 3rem', fontSize: '1.25rem', borderRadius: '50px', fontWeight: 700 }}
                    >
                        Connect & Begin
                    </button>
                </div>
            </div>
        );
    }

    if (status === 'completed') {
        return (
            <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', backgroundColor: '#f9fafb', padding: '2rem', alignItems: 'center' }}>
                <div className="card" style={{ maxWidth: '800px', width: '100%', padding: '3rem 2rem' }}>
                    <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
                        <CheckCircle size={64} color="var(--success)" style={{ margin: '0 auto 1.5rem auto' }} />
                        <h1 style={{ fontSize: '2.5rem', fontWeight: 800, color: '#111827', margin: '0 0 0.5rem 0' }}>Interview Completed</h1>
                        <p style={{ fontSize: '1.1rem', color: '#6b7280', margin: 0 }}>The AI has finalized your technical evaluation.</p>
                    </div>

                    <div style={{ background: '#f8fafc', padding: '2rem', borderRadius: '12px', marginBottom: '2rem' }}>
                        <h2 style={{ fontSize: '1.5rem', marginBottom: '1rem', color: '#334155' }}>Final Score: {evaluation?.total_score}/10</h2>
                        <h3 style={{ fontSize: '1.1rem', color: '#0f172a', marginTop: '1.5rem' }}>Strengths:</h3>
                        <p style={{ color: '#475569', lineHeight: 1.6 }}>{evaluation?.strengths}</p>

                        <h3 style={{ fontSize: '1.1rem', color: '#0f172a', marginTop: '1.5rem' }}>Weaknesses:</h3>
                        <p style={{ color: '#475569', lineHeight: 1.6 }}>{evaluation?.weaknesses}</p>

                        <div style={{ marginTop: '2rem', padding: '1rem', background: evaluation?.recommendation?.toLowerCase().includes('no') ? '#fef2f2' : '#f0fdf4', borderRadius: '8px', border: `1px solid ${evaluation?.recommendation?.toLowerCase().includes('no') ? '#fecaca' : '#bbf7d0'}`, textAlign: 'center' }}>
                            <strong style={{ color: evaluation?.recommendation?.toLowerCase().includes('no') ? '#b91c1c' : '#15803d', fontSize: '1.2rem' }}>Recommendation: {evaluation?.recommendation}</strong>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    // Active Interface (connecting, listening, thinking, speaking)
    const getStatusText = () => {
        if (status === 'connecting') return "Establishing secure connection...";
        if (status === 'connected') return "Connected. Initializing AI...";
        if (status === 'listening') return "AI is listening...";
        if (status === 'thinking') return "AI is analyzing...";
        if (status === 'speaking') return "AI is speaking...";
        return "";
    };

    return (
        <div style={{ minHeight: '100vh', display: 'flex', backgroundColor: '#f8fafc' }}>

            {/* Left Column: Visualization & Controls */}
            <div style={{ flex: '1 1 50%', display: 'flex', flexDirection: 'column', padding: '3rem', borderRight: '1px solid #e2e8f0', justifyContent: 'center', alignItems: 'center', background: '#ffffff', position: 'relative' }}>

                <h2 style={{ position: 'absolute', top: '2rem', left: '3rem', fontSize: '1.5rem', fontWeight: 800, color: '#111827', margin: 0 }}>AI Interviewer</h2>
                <div style={{ position: 'absolute', top: '2.25rem', right: '3rem', display: 'flex', alignItems: 'center', gap: '1.5rem' }}>

                    {/* 60 Minute Countdown Timer */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: timeLeft <= 300 ? '#ef4444' : '#475569', fontSize: '1.1rem', fontWeight: 600, background: '#f1f5f9', padding: '0.4rem 0.8rem', borderRadius: '8px' }}>
                        <Timer size={18} />
                        {formatTime(timeLeft)}
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#64748b', fontSize: '0.9rem' }}>
                        <div style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--success)', animation: 'pulse 2s infinite' }}></div>
                        WebSocket Live
                    </div>
                </div>

                <div
                    style={{
                        width: '240px',
                        height: '240px',
                        borderRadius: '50%',
                        background: status === 'listening' ? 'var(--primary)' : status === 'speaking' ? '#10b981' : '#cbd5e1',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: 'white',
                        transition: 'background 0.3s ease',
                        boxShadow: status === 'listening' ? `0 0 0 ${volume * 0.5}px rgba(79, 70, 229, 0.2)` : 'none',
                        marginBottom: '3rem',
                        position: 'relative',
                        zIndex: 10
                    }}
                >
                    {status === 'speaking' && <Volume2 size={80} style={{ animation: 'pulse 1s infinite' }} />}
                    {status === 'thinking' && <BrainCircuit size={80} style={{ animation: 'spin 3s linear infinite' }} />}
                    {status === 'listening' && <Mic size={80} />}
                    {(status === 'connecting' || status === 'connected') && <Radio size={80} style={{ animation: 'pulse 1.5s infinite' }} />}
                </div>

                <h3 style={{ fontSize: '1.5rem', color: '#334155', margin: '0 0 2rem 0', fontWeight: 600 }}>
                    {getStatusText()}
                </h3>

                {/* Candidate Hands-Free Status */}
                <div style={{ minHeight: '54px', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                    {status === 'listening' ? (
                        <div style={{ color: 'var(--primary)', fontWeight: 600, animation: 'pulse 2s infinite', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <Mic size={18} />
                            Microphone Open. Speak your response...
                        </div>
                    ) : status === 'speaking' ? (
                        <div style={{ color: '#10b981', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <Volume2 size={18} />
                            AI is speaking...
                        </div>
                    ) : null}
                </div>

            </div>

            {/* Right Column: Transcript */}
            <div style={{ flex: '1 1 50%', display: 'flex', flexDirection: 'column', backgroundColor: '#f1f5f9' }}>
                <div style={{ padding: '1.5rem 2rem', borderBottom: '1px solid #e2e8f0', background: 'white' }}>
                    <h3 style={{ margin: 0, fontSize: '1.1rem', color: '#1e293b' }}>Live Transcript</h3>
                </div>

                <div style={{ flex: 1, padding: '2rem', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                    {transcript.map((msg, i) => (
                        <div key={msg.id || i} style={{ display: 'flex', justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start' }}>
                            <div style={{
                                maxWidth: '80%',
                                padding: '1rem 1.5rem',
                                borderRadius: '16px',
                                borderBottomLeftRadius: msg.role === 'ai' ? '4px' : '16px',
                                borderBottomRightRadius: msg.role === 'user' ? '4px' : '16px',
                                background: msg.role === 'user' ? 'var(--primary)' : 'white',
                                color: msg.role === 'user' ? 'white' : '#1e293b',
                                boxShadow: '0 2px 10px rgba(0,0,0,0.05)',
                                lineHeight: 1.5,
                                fontSize: '1.05rem',
                                position: 'relative'
                            }}>
                                {msg.text}
                                {msg.role === 'ai' && msg.isPartial && (
                                    <span style={{ display: 'inline-block', ml: 2, animation: 'pulse 1s infinite' }}>...</span>
                                )}
                            </div>
                        </div>
                    ))}
                    <div ref={messagesEndRef} />
                </div>
            </div>

        </div>
    );
}

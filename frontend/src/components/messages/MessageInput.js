import React, { useEffect, useRef, useState } from "react";
import { BsSend } from "react-icons/bs";
import { FiMic, FiSquare, FiX, FiSmile, FiPaperclip } from "react-icons/fi";
import useSendMessage from "../../hooks/useSendMessage";
import toast from "react-hot-toast";

const stickers = [
  ["😀", "Smile"], ["😂", "Laugh"], ["😍", "Love"], ["🥳", "Celebrate"],
  ["👍", "Like"], ["👏", "Applause"], ["🔥", "Fire"], ["🎉", "Party"],
  ["❤️", "Heart"], ["🤝", "Handshake"], ["😎", "Cool"], ["🙏", "Thanks"],
];

const formatTime = (seconds) => {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${String(secs).padStart(2, "0")}`;
};

const MessageInput = () => {
  const [message, setMessage] = useState("");
  const [stickerOpen, setStickerOpen] = useState(false);
  const [recording, setRecording] = useState(false);
  const [recordedBlob, setRecordedBlob] = useState(null);
  const [recordedUrl, setRecordedUrl] = useState("");
  const [elapsed, setElapsed] = useState(0);
  const { loading, sendMessage } = useSendMessage();
  const recorderRef = useRef(null);
  const streamRef = useRef(null);
  const chunksRef = useRef([]);
  const timerRef = useRef(null);
  const elapsedRef = useRef(0);
  const fileInputRef = useRef(null);

  useEffect(() => () => {
    clearInterval(timerRef.current);
    streamRef.current?.getTracks().forEach((track) => track.stop());
    if (recordedUrl) URL.revokeObjectURL(recordedUrl);
  }, [recordedUrl]);

  const startRecording = async () => {
    if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) {
      toast.error("Voice recording is not supported by this browser");
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const supportedTypes = [
        "audio/webm;codecs=opus",
        "audio/webm",
        "audio/ogg;codecs=opus",
        "audio/mp4",
        "audio/x-m4a",
      ];
      const mimeType = typeof MediaRecorder.isTypeSupported === "function"
        ? supportedTypes.find((type) => MediaRecorder.isTypeSupported(type))
        : undefined;
      const recorder = mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream);
      chunksRef.current = [];
      recorder.ondataavailable = (event) => {
        if (event.data.size) chunksRef.current.push(event.data);
      };
      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: recorder.mimeType || "audio/webm" });
        setRecordedBlob(blob);
        setRecordedUrl(URL.createObjectURL(blob));
        streamRef.current?.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
      };
      recorderRef.current = recorder;
      recorder.start(250);
      elapsedRef.current = 0;
      setElapsed(0);
      setRecording(true);
      timerRef.current = setInterval(() => {
        elapsedRef.current += 1;
        setElapsed(elapsedRef.current);
      }, 1000);
    } catch (error) {
      const messages = {
        NotAllowedError: "Microphone permission was denied",
        PermissionDeniedError: "Microphone permission was denied",
        NotFoundError: "No microphone was found",
        NotReadableError: "Microphone is busy or unavailable",
        NotSupportedError: "Voice recording is not supported by this browser",
        SecurityError: "Microphone access requires a secure HTTPS page",
      };
      toast.error(messages[error.name] || "Unable to start voice recording");
    }
  };

  const stopRecording = () => {
    clearInterval(timerRef.current);
    setRecording(false);
    recorderRef.current?.stop();
  };

  const clearRecording = () => {
    if (recordedUrl) URL.revokeObjectURL(recordedUrl);
    setRecordedUrl("");
    setRecordedBlob(null);
    setElapsed(0);
    elapsedRef.current = 0;
  };

  const sendVoice = async () => {
    if (!recordedBlob) return;
    const success = await sendMessage({ type: "voice", blob: recordedBlob, duration: elapsed });
    if (success) clearRecording();
  };

  const submit = async (e) => {
    e.preventDefault();
    const text = message.trim();
    if (!text || loading) return;
    const success = await sendMessage({ type: "text", message: text });
    if (success) setMessage("");
  };

  const sendSticker = async (sticker) => {
    setStickerOpen(false);
    await sendMessage({ type: "sticker", message: sticker });
  };

  const sendAttachment = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (file.size > 25 * 1024 * 1024) {
      toast.error("Attachments must be 25 MB or smaller");
      return;
    }
    await sendMessage({ type: "attachment", file });
  };

  return (
    <div className="flex-shrink-0 p-3 sm:p-4 border-t border-slate-700/60 bg-slate-950/25">
      {recording ? (
        <div className="surface-input rounded-xl h-12 px-4 flex items-center gap-3">
          <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
          <span className="text-sm text-slate-300">Recording {formatTime(elapsed)}</span>
          <button type="button" onClick={stopRecording} className="ml-auto icon-button w-9 h-9 text-red-400" title="Stop recording"><FiSquare /></button>
        </div>
      ) : recordedUrl ? (
        <div className="surface-input rounded-xl p-2 flex items-center gap-2">
          <audio controls src={recordedUrl} className="h-9 min-w-0 flex-1" />
          <span className="text-xs text-slate-400">{formatTime(elapsed)}</span>
          <button type="button" onClick={clearRecording} className="icon-button w-9 h-9" title="Cancel voice message"><FiX /></button>
          <button type="button" onClick={sendVoice} disabled={loading} className="primary-button w-9 h-9 rounded-lg flex items-center justify-center" title="Send voice message"><BsSend /></button>
        </div>
      ) : (
        <form onSubmit={submit}>
          <div className="w-full relative flex items-center gap-2">
            <div className="relative">
              <button type="button" onClick={() => setStickerOpen((open) => !open)} className="icon-button w-10 h-10 text-sky-400" title="Choose sticker"><FiSmile className="text-xl" /></button>
              {stickerOpen && (
                <div className="absolute bottom-12 left-0 z-50 w-[280px] max-w-[calc(100vw-24px)] glass-panel rounded-2xl p-3 grid grid-cols-4 gap-2">
                  {stickers.map(([sticker, label]) => (
                    <button type="button" key={label} onClick={() => sendSticker(sticker)} className="h-14 rounded-xl hover:bg-slate-700/70 text-3xl" title={label}>{sticker}</button>
                  ))}
                </div>
              )}
            </div>
            <input
              type="text"
              className="surface-input text-sm rounded-xl block w-full py-3.5 px-4 min-w-0"
              placeholder="Send a message"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
            />
            <input ref={fileInputRef} type="file" className="hidden" onChange={sendAttachment} />
            <button type="button" onClick={() => fileInputRef.current?.click()} disabled={loading} className="icon-button w-10 h-10 text-sky-400" title="Attach any file"><FiPaperclip className="text-xl" /></button>
            <button type="button" onClick={startRecording} disabled={loading} className="icon-button w-10 h-10 text-sky-400" title="Record voice message"><FiMic className="text-xl" /></button>
            <button disabled={loading || !message.trim()} type="submit" className="w-10 h-10 rounded-lg primary-button flex items-center justify-center disabled:opacity-40" title="Send message">
              <BsSend className="text-sm" />
            </button>
          </div>
        </form>
      )}
    </div>
  );
};

export default MessageInput;

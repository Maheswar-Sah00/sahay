import { useCallback, useRef, useState } from "react";
import { useScribe } from "@elevenlabs/react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

// ElevenLabs Scribe language codes mapping
const LANGUAGE_CODES: Record<string, string> = {
  en: "eng", // English
  hi: "hin", // Hindi
  te: "tel", // Telugu
};

export const useVoiceInput = (onTranscript: (text: string) => void, language: string = "en") => {
  const [isConnecting, setIsConnecting] = useState(false);
  // State-based buffer so the component always has the latest partial
  const [latestPartial, setLatestPartial] = useState("");
  const lastCommittedRef = useRef<string>("");

  const scribe = useScribe({
    modelId: "scribe_v2_realtime",
    onPartialTranscript: (data) => {
      const t = data.text?.trim() ?? "";
      console.log("Partial transcript:", t);
      setLatestPartial(t);
    },
    onCommittedTranscript: (data) => {
      const t = data.text?.trim() ?? "";
      console.log("Committed transcript:", t);
      if (!t) return;
      if (t === lastCommittedRef.current) return;
      lastCommittedRef.current = t;
      setLatestPartial(""); // clear partial after commit
      onTranscript(t);
    },
    onDisconnect: () => {
      console.log("Scribe disconnected");
    },
  });

  const startRecording = useCallback(async () => {
    setIsConnecting(true);
    try {
      lastCommittedRef.current = "";
      setLatestPartial("");

      await navigator.mediaDevices.getUserMedia({ audio: true });

      const { data, error } = await supabase.functions.invoke(
        "elevenlabs-scribe-token"
      );

      if (error) {
        console.error("Error fetching scribe token:", error);
        throw new Error("Failed to get voice token");
      }

      if (!data?.token) {
        throw new Error("No token received");
      }

      console.log("Starting voice recording...");

      await scribe.connect({
        token: data.token,
        microphone: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });

      toast.success("Voice input active - speak now!");
    } catch (error) {
      console.error("Failed to start voice recording:", error);
      if (error instanceof Error && error.name === "NotAllowedError") {
        toast.error(
          "Microphone access denied. Please enable microphone permissions."
        );
      } else {
        toast.error("Failed to start voice input. Please try again.");
      }
    } finally {
      setIsConnecting(false);
    }
  }, [scribe]);

  // flushAndStop: call this with the CURRENT latestPartial from React state
  const flushAndStop = useCallback(
    async (partialToFlush: string) => {
      console.log("Stopping voice recording, flushing:", partialToFlush);
      const t = partialToFlush.trim();
      if (t && t !== lastCommittedRef.current) {
        lastCommittedRef.current = t;
        onTranscript(t);
      }
      scribe.disconnect();
      setLatestPartial("");
      toast.info("Voice input stopped");
    },
    [onTranscript, scribe]
  );

  return {
    isConnecting,
    isRecording: scribe.isConnected,
    latestPartial, // use this in the component for display AND flush
    startRecording,
    flushAndStop,
  };
};

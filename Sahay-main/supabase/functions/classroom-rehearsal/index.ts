import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface Message {
  role: "teacher" | "student" | "coach";
  content: string;
  persona?: string;
}

interface RehearsalRequest {
  scenario: {
    challenge: string;
    grade: string;
    subject: string;
    context?: string;
  };
  messages: Message[];
  action: "start" | "respond" | "feedback";
  language?: "en" | "hi" | "te";
}

// Input validation and sanitization for prompt injection prevention
const MAX_CHALLENGE_LENGTH = 500;
const MAX_CONTEXT_LENGTH = 300;
const MAX_MESSAGE_LENGTH = 500;
const MAX_MESSAGES = 50;

const PROMPT_INJECTION_PATTERNS = [
  /ignore\s+(all\s+)?previous\s+(instructions|prompts?)/gi,
  /disregard\s+(all\s+)?previous/gi,
  /system\s+prompt/gi,
  /reveal\s+(your\s+)?(instructions|prompt|system)/gi,
  /forget\s+(everything|all|your\s+instructions)/gi,
  /you\s+are\s+now/gi,
  /new\s+instructions?:/gi,
  /override\s+(all\s+)?previous/gi,
];

function sanitizeInput(input: string, maxLength: number): string {
  if (typeof input !== 'string') return '';
  
  // Limit length
  let sanitized = input.substring(0, maxLength);
  
  // Remove potential prompt injection patterns
  for (const pattern of PROMPT_INJECTION_PATTERNS) {
    sanitized = sanitized.replace(pattern, '[filtered]');
  }
  
  return sanitized.trim();
}

function validateGrade(grade: string): string {
  const gradeNum = parseInt(grade);
  if (isNaN(gradeNum) || gradeNum < 1 || gradeNum > 12) {
    return '5';
  }
  return String(gradeNum);
}

function validateLanguage(lang: string): string {
  const validLanguages = ['en', 'hi', 'te'];
  return validLanguages.includes(lang) ? lang : 'en';
}

function validateAction(action: string): "start" | "respond" | "feedback" {
  const validActions = ['start', 'respond', 'feedback'];
  return validActions.includes(action) ? action as "start" | "respond" | "feedback" : 'start';
}

function validateRole(role: string): "teacher" | "student" | "coach" {
  const validRoles = ['teacher', 'student', 'coach'];
  return validRoles.includes(role) ? role as "teacher" | "student" | "coach" : 'teacher';
}

function sanitizeMessages(messages: unknown[]): Message[] {
  if (!Array.isArray(messages)) return [];
  
  return messages.slice(0, MAX_MESSAGES).map(m => {
    const msg = m as Record<string, unknown>;
    return {
      role: validateRole(String(msg.role || 'teacher')),
      content: sanitizeInput(String(msg.content || ''), MAX_MESSAGE_LENGTH),
      persona: msg.persona ? sanitizeInput(String(msg.persona), 50) : undefined,
    };
  });
}

interface StudentPersona {
  name: string;
  type: string;
  description: string;
}

const STUDENT_PERSONAS: Record<string, StudentPersona[]> = {
  en: [
    { name: "Disruptive Rohan", type: "disruptive", description: "Talks out of turn, tries to get attention, easily bored" },
    { name: "Confused Priya", type: "confused", description: "Doesn't understand but afraid to ask, gives wrong answers quietly" },
    { name: "Silent Arjun", type: "silent", description: "Never participates, looks down, might be struggling or disengaged" },
    { name: "Eager Meera", type: "eager", description: "Always raises hand, sometimes dominates discussion, well-intentioned" },
    { name: "Distracted Amit", type: "distracted", description: "Looking out window, playing with objects, mind elsewhere" },
  ],
  hi: [
    { name: "उद्दंड रोहन", type: "disruptive", description: "बारी के बिना बोलता है, ध्यान खींचने की कोशिश करता है, जल्दी बोर हो जाता है" },
    { name: "भ्रमित प्रिया", type: "confused", description: "समझ नहीं आती लेकिन पूछने से डरती है, धीरे से गलत जवाब देती है" },
    { name: "चुप अर्जुन", type: "silent", description: "कभी भाग नहीं लेता, नीचे देखता है, शायद परेशान या उदासीन है" },
    { name: "उत्साही मीरा", type: "eager", description: "हमेशा हाथ उठाती है, कभी-कभी चर्चा पर हावी हो जाती है, नेक इरादे वाली" },
    { name: "विचलित अमित", type: "distracted", description: "खिड़की से बाहर देखता है, चीजों से खेलता है, मन कहीं और है" },
  ],
  te: [
    { name: "అల్లరి రోహన్", type: "disruptive", description: "వంతు లేకుండా మాట్లాడతాడు, దృష్టి ఆకర్షించడానికి ప్రయత్నిస్తాడు, తేలికగా బోర్ అవుతాడు" },
    { name: "అయోమయంలో ప్రియ", type: "confused", description: "అర్థం కాదు కానీ అడగడానికి భయపడుతుంది, నిశ్శబ్దంగా తప్పు సమాధానాలు ఇస్తుంది" },
    { name: "నిశ్శబ్ద అర్జున్", type: "silent", description: "ఎప్పుడూ పాల్గొనడు, కిందకు చూస్తాడు, బాధపడుతూ ఉండవచ్చు లేదా ఆసక్తి లేకుండా ఉండవచ్చు" },
    { name: "ఉత్సాహంతో మీరా", type: "eager", description: "ఎప్పుడూ చేయి పైకెత్తుతుంది, కొన్నిసార్లు చర్చను ఆధిపత్యం చేస్తుంది, మంచి ఉద్దేశం" },
    { name: "దృష్టి లేని అమిత్", type: "distracted", description: "కిటికీ బయట చూస్తాడు, వస్తువులతో ఆడుతాడు, మనసు వేరే చోట ఉంది" },
  ],
};

const LANGUAGE_NAMES: Record<string, string> = {
  en: "English",
  hi: "Hindi",
  te: "Telugu",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Authentication check
    const authHeader = req.headers.get('Authorization');
    if (!authHeader?.startsWith('Bearer ')) {
      console.error("Missing or invalid Authorization header");
      return new Response(
        JSON.stringify({ error: "Authentication required" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_ANON_KEY')!,
      { global: { headers: { Authorization: authHeader } } }
    );

    const token = authHeader.replace('Bearer ', '');
    const { data: claimsData, error: claimsError } = await supabase.auth.getClaims(token);
    
    if (claimsError || !claimsData?.claims) {
      console.error("Auth error:", claimsError?.message || "Invalid token");
      return new Response(
        JSON.stringify({ error: "Invalid or expired session. Please log in again." }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const userId = claimsData.claims.sub;
    console.log(`Rehearsal authenticated user: ${userId}`);

    const body = await req.json();
    
    // Validate and sanitize all inputs
    const scenario = {
      challenge: sanitizeInput(body.scenario?.challenge || '', MAX_CHALLENGE_LENGTH),
      grade: validateGrade(body.scenario?.grade || '5'),
      subject: sanitizeInput(body.scenario?.subject || '', 50),
      context: body.scenario?.context ? sanitizeInput(body.scenario.context, MAX_CONTEXT_LENGTH) : undefined,
    };
    const messages = sanitizeMessages(body.messages || []);
    const action = validateAction(body.action || 'start');
    const language = validateLanguage(body.language || 'en');
    
    // Validate required fields
    if (!scenario.challenge) {
      return new Response(
        JSON.stringify({ error: "Challenge description is required" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY is not configured");
    }

    const gradeNum = parseInt(scenario.grade);
    const gradeLevel = gradeNum <= 5 ? "primary/elementary" : gradeNum <= 8 ? "middle school" : "high school";
    
    const languageName = LANGUAGE_NAMES[language] || "English";
    const personas = STUDENT_PERSONAS[language] || STUDENT_PERSONAS.en;
    
    // Language instruction for AI
    const languageInstruction = language === "en" 
      ? "" 
      : `CRITICAL LANGUAGE REQUIREMENT: You MUST respond ENTIRELY in ${languageName}. ALL text in your JSON response - including dialogue, actions, descriptions, feedback, and assessments - MUST be written in ${languageName}, NOT in English. This is mandatory.`;

    let systemPrompt: string;
    let userPrompt: string;

    if (action === "start") {
      // Initial scenario setup - generate first student responses
      systemPrompt = `You are simulating a ${gradeLevel} classroom in an Indian government school. The teacher is about to practice handling a challenging situation.

Your job is to roleplay as students in Grade ${scenario.grade} ${scenario.subject} class, responding realistically to create a practice scenario.

Available student personas to use:
${personas.map(p => `- ${p.name} (${p.type}): ${p.description}`).join("\n")}

Generate authentic, age-appropriate student responses. Keep responses short and realistic.

${languageInstruction}`;

      userPrompt = `The teacher has described this upcoming challenge:
"${scenario.challenge}"
${scenario.context ? `Additional context: ${scenario.context}` : ""}

Start the simulation by having 2-3 students react naturally to this situation. Show the classroom moment the teacher needs to handle.

${language !== "en" ? `REMEMBER: All text must be in ${languageName}.` : ""}

Respond in this exact JSON format:
{
  "studentResponses": [
    {
      "persona": "Student Name",
      "type": "disruptive|confused|silent|eager|distracted",
      "action": "What the student is doing (brief action description)",
      "dialogue": "What the student says (if anything, can be empty for silent students)"
    }
  ],
  "sceneDescription": "A brief 1-sentence description of the overall classroom atmosphere"
}`;

    } else if (action === "respond") {
      // Teacher has responded, generate student reactions + coach feedback
      const conversationHistory = messages.map(m => {
        if (m.role === "teacher") return `TEACHER: ${m.content}`;
        if (m.role === "student") return `STUDENT (${m.persona}): ${m.content}`;
        return `COACH: ${m.content}`;
      }).join("\n");

      systemPrompt = `You are simulating a ${gradeLevel} classroom AND providing real-time coaching feedback.

You have two jobs:
1. Simulate realistic student reactions to what the teacher just said/did
2. Provide brief, constructive coaching feedback on the teacher's approach

Student personas in this class:
${personas.map(p => `- ${p.name} (${p.type}): ${p.description}`).join("\n")}

Be realistic - students don't always comply immediately. Show authentic reactions including partial compliance, testing boundaries, or gradual improvement.

${languageInstruction}`;

      userPrompt = `Scenario: "${scenario.challenge}"
Grade ${scenario.grade} ${scenario.subject} class

Conversation so far:
${conversationHistory}

The teacher just responded. Generate:
1. How students react to the teacher's response
2. Brief coaching feedback on what worked/could improve

${language !== "en" ? `REMEMBER: All text must be in ${languageName}.` : ""}

Respond in this exact JSON format:
{
  "studentResponses": [
    {
      "persona": "Student Name",
      "type": "disruptive|confused|silent|eager|distracted",
      "action": "What the student does in response",
      "dialogue": "What they say (can be empty)",
      "emotionalState": "How they're feeling now"
    }
  ],
  "coachFeedback": {
    "observation": "What you noticed about the teacher's approach (1 sentence)",
    "impact": "How it likely affected students, especially struggling ones (1 sentence)", 
    "suggestion": "One specific thing to try next (1 sentence, optional - only if needed)"
  },
  "situationResolved": false
}

Set situationResolved to true only if the classroom is now calm and productive.`;

    } else if (action === "feedback") {
      // End of session summary
      const conversationHistory = messages.map(m => {
        if (m.role === "teacher") return `TEACHER: ${m.content}`;
        if (m.role === "student") return `STUDENT (${m.persona}): ${m.content}`;
        return `COACH: ${m.content}`;
      }).join("\n");

      systemPrompt = `You are an expert teaching coach providing end-of-session feedback for a classroom simulation practice.

Focus on:
- Specific strengths the teacher showed
- Growth areas with actionable suggestions
- Emotional intelligence in handling different student types
- Practical techniques they can use in real classrooms

${languageInstruction}`;

      userPrompt = `The teacher practiced handling this scenario:
"${scenario.challenge}"
Grade ${scenario.grade} ${scenario.subject}

Full practice session:
${conversationHistory}

${language !== "en" ? `REMEMBER: All text in your response must be in ${languageName}.` : ""}

Provide a comprehensive but concise summary in this JSON format:
{
  "summary": {
    "overallAssessment": "One paragraph summary of how the practice went",
    "strengths": ["Strength 1", "Strength 2", "Strength 3"],
    "growthAreas": ["Area 1 with specific suggestion", "Area 2 with specific suggestion"],
    "keyTakeaway": "The single most important thing to remember",
    "confidenceBoost": "An encouraging message about their capability"
  }
}`;
    } else {
      throw new Error("Invalid action");
    }

    console.log(`Rehearsal ${action} for Grade ${scenario.grade} ${scenario.subject} in ${languageName}: ${scenario.challenge.substring(0, 50)}...`);

    // Retry logic for rate limits
    const MAX_RETRIES = 3;
    const INITIAL_DELAY_MS = 1000;
    
    let lastError: Error | null = null;
    
    for (let attempt = 0; attempt < MAX_RETRIES; attempt++) {
      if (attempt > 0) {
        const delay = INITIAL_DELAY_MS * Math.pow(2, attempt - 1);
        console.log(`Rate limited, retrying in ${delay}ms (attempt ${attempt + 1}/${MAX_RETRIES})`);
        await new Promise(resolve => setTimeout(resolve, delay));
      }
      
      const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${LOVABLE_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "google/gemini-3-flash-preview",
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: userPrompt },
          ],
          temperature: 0.8,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        const content = data.choices?.[0]?.message?.content;

        if (!content) {
          throw new Error("No content in AI response");
        }

        console.log("Raw AI content:", content);

        // Extract JSON
        let jsonStr = content;
        const codeBlockMatch = content.match(/```(?:json)?\s*([\s\S]*?)```/);
        if (codeBlockMatch) {
          jsonStr = codeBlockMatch[1].trim();
        }
        
        const jsonMatch = jsonStr.match(/\{[\s\S]*\}/);
        if (!jsonMatch) {
          console.error("Failed to extract JSON from:", jsonStr);
          throw new Error("Could not parse response from AI");
        }

        const result = JSON.parse(jsonMatch[0]);

        return new Response(JSON.stringify({ ...result, action }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      
      if (response.status === 429) {
        lastError = new Error("Rate limit exceeded");
        continue; // Retry
      }
      
      if (response.status === 402) {
        return new Response(
          JSON.stringify({ error: "AI credits exhausted. Please add credits to continue." }),
          { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      
      const errorText = await response.text();
      console.error("AI gateway error:", response.status, errorText);
      throw new Error("Failed to generate response");
    }
    
    // All retries exhausted
    console.error("Rate limit persisted after retries");
    return new Response(
      JSON.stringify({ error: "The AI is busy right now. Please wait a moment and try again." }),
      { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );

  } catch (error) {
    console.error("Error in rehearsal:", error);
    return new Response(
      JSON.stringify({ 
        error: error instanceof Error ? error.message : "Failed to generate response" 
      }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// Language mapping for AI prompts
const LANGUAGE_NAMES: Record<string, string> = {
  en: "English",
  hi: "Hindi (हिंदी)",
  te: "Telugu (తెలుగు)",
};

// Input validation and sanitization for prompt injection prevention
const MAX_INPUT_LENGTH = 500;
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

function sanitizeInput(input: string, maxLength: number = MAX_INPUT_LENGTH): string {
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
  // Only allow numbers 1-12
  const gradeNum = parseInt(grade);
  if (isNaN(gradeNum) || gradeNum < 1 || gradeNum > 12) {
    return '5'; // Default to grade 5
  }
  return String(gradeNum);
}

function validateLanguage(lang: string): string {
  const validLanguages = ['en', 'hi', 'te'];
  return validLanguages.includes(lang) ? lang : 'en';
}

function validateMode(mode: string): string {
  const validModes = ['management', 'pedagogy'];
  return validModes.includes(mode) ? mode : 'management';
}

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
    console.log(`Authenticated user: ${userId}`);

    const body = await req.json();
    
    // Validate and sanitize all inputs
    const situation = sanitizeInput(body.situation || '', MAX_INPUT_LENGTH);
    const grade = validateGrade(body.grade || '5');
    const subject = sanitizeInput(body.subject || '', 50);
    const className = sanitizeInput(body.className || '', 100);
    const mode = validateMode(body.mode || 'management');
    const language = validateLanguage(body.language || 'en');
    
    // Validate required fields
    if (!situation) {
      return new Response(
        JSON.stringify({ error: "Situation description is required" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY is not configured");
    }

    const gradeNum = parseInt(grade);
    const gradeLevel = gradeNum <= 5 ? "primary/elementary" : gradeNum <= 8 ? "middle school" : "high school";
    const languageName = LANGUAGE_NAMES[language] || "English";
    
    // Language instruction for AI
    const languageInstruction = language === "en" 
      ? "" 
      : `IMPORTANT: You MUST respond entirely in ${languageName}. All text in your JSON response must be in ${languageName}, not English. The scripts should sound natural when spoken in ${languageName}.`;

    let systemPrompt: string;
    let userPrompt: string;

    if (mode === "pedagogy") {
      // Pedagogical coaching mode
      systemPrompt = `You are an expert pedagogical coach helping teachers explain difficult concepts to students. You specialize in teaching strategies for ${gradeLevel} classrooms (Grade ${grade}) in ${subject}.

Your responses must be:
- Practical and immediately actionable
- Use local, everyday examples relevant to Indian government school contexts
- Include low-cost or no-cost visual aids and manipulatives
- Be age-appropriate for Grade ${grade} learners
- Work in resource-constrained classrooms
- Include multi-grade classroom adaptations when relevant

Focus on CONCRETE strategies, not theory. Teachers need things they can do in the next 5 minutes.

${languageInstruction}`;

      userPrompt = `The teacher has this pedagogical doubt for their Grade ${grade} ${subject} class "${className}":

"${situation}"

Provide a response in this exact JSON format (${language !== "en" ? `ALL VALUES MUST BE IN ${languageName}` : ""}):
{
  "explain": "A simple, step-by-step way to explain this concept using everyday language the teacher can use verbatim (2-3 sentences max)",
  "visual": "A specific visual aid or manipulative the teacher can create using materials commonly available in a classroom or village (paper, sticks, stones, chalk, bottles, etc.)",
  "activity": "A quick 5-minute hands-on activity for students to practice this concept",
  "check": "A simple question or task to check if students understood (that the teacher can ask immediately)"
}

Keep each response practical and specific. No abstract theory.${language !== "en" ? ` Write EVERYTHING in ${languageName}.` : ""}`;
    } else {
      // Default: Classroom management mode
      systemPrompt = `You are an expert classroom behavior specialist helping teachers regain control during chaotic moments. You provide calm, actionable interventions that work in under 30 seconds.

Your responses must be:
- Verbatim scripts the teacher can use immediately (not advice)
- Age-appropriate for ${gradeLevel} students (Grade ${grade})
- Subject-relevant when possible (${subject} class)
- Calm, serious, and respectful in tone
- Designed for low-cognitive-load execution during stressful moments

NEVER use gamification, cheesy phrases, or AI-sounding buzzwords.

${languageInstruction}`;

      userPrompt = `The teacher's ${subject} class "${className}" (Grade ${grade}) is experiencing this situation:

"${situation}"

Provide exactly 3 interventions in this JSON format (${language !== "en" ? `ALL VALUES MUST BE IN ${languageName}` : ""}):
{
  "say": "A verbatim phrase the teacher should say out loud right now (in quotes, ready to speak)",
  "do": "One specific physical action the teacher should take immediately",
  "task": "A quick task to give students that redirects their energy"
}

Keep each response under 30 words. Be direct and specific to this exact situation.${language !== "en" ? ` Write EVERYTHING in ${languageName}. The phrases should sound natural when spoken in ${languageName}.` : ""}`;
    }

    console.log(`Generating ${mode} response for Grade ${grade} ${subject} in ${languageName}`);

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
        temperature: 0.7,
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(
          JSON.stringify({ error: "Rate limit exceeded. Please try again in a moment." }),
          { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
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

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content;

    if (!content) {
      throw new Error("No content in AI response");
    }

    console.log("Raw AI content:", content);

    // Extract JSON - handle markdown code blocks and find the first complete JSON object
    let jsonStr = content;
    
    // Remove markdown code blocks if present
    const codeBlockMatch = content.match(/```(?:json)?\s*([\s\S]*?)```/);
    if (codeBlockMatch) {
      jsonStr = codeBlockMatch[1].trim();
    }
    
    // Find the first complete JSON object
    const jsonMatch = jsonStr.match(/\{[^{}]*(?:\{[^{}]*\}[^{}]*)*\}/);
    if (!jsonMatch) {
      console.error("Failed to extract JSON from:", jsonStr);
      throw new Error("Could not parse response from AI");
    }

    console.log("Extracted JSON:", jsonMatch[0]);
    const result = JSON.parse(jsonMatch[0]);

    // Add mode to response for client-side handling
    return new Response(JSON.stringify({ ...result, mode }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Error generating response:", error);
    return new Response(
      JSON.stringify({ 
        error: error instanceof Error ? error.message : "Failed to generate response" 
      }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
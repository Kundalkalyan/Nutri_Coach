import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";
import { PrismaClient } from "./src/generated/prisma/client";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

dotenv.config();

const adapter = new PrismaBetterSqlite3({ url: process.env.DATABASE_URL! });
const prisma = new PrismaClient({ adapter });

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "10mb" }));

// Signup
app.post("/api/signup", async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res
        .status(400)
        .json({ error: "Email and password are required." });
    }

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return res
        .status(409)
        .json({ error: "An account with this email already exists." });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
      data: { email, password: hashedPassword },
    });

    res.status(201).json({ id: user.id, email: user.email });
  } catch (error: any) {
    console.error("Signup error:", error);
    res.status(500).json({ error: "Failed to create account." });
  }
});

// Login
app.post("/api/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res
        .status(400)
        .json({ error: "Email and password are required." });
    }

    const user = await prisma.user.findUnique({ where: { email } });
    const success = user
      ? await bcrypt.compare(password, user.password)
      : false;

    // Log every attempt, success or fail
    if (user) {
      await prisma.loginLog.create({
        data: {
          userId: user.id,
          success,
          ipAddress: req.ip,
        },
      });
    }

    if (!success || !user) {
      return res.status(401).json({ error: "Invalid email or password." });
    }

    const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET!, {
      expiresIn: "7d",
    });

    res.json({ token, user: { id: user.id, email: user.email } });
  } catch (error: any) {
    console.error("Login error:", error);
    res.status(500).json({ error: "Login failed." });
  }
});

// Initialize GoogleGenAI client on the server-side
const ai = process.env.GEMINI_API_KEY
  ? new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    })
  : null;

// API Endpoint for AI Chatbot (NutriCoach AI)
app.post("/api/gemini/chat", async (req, res) => {
  try {
    if (!ai) {
      return res.status(500).json({
        error:
          "GEMINI_API_KEY is not configured on the server. Please check your Secrets in the settings panel.",
      });
    }

    const { messages, profile, recentMeals, recentWorkouts } = req.body;

    // Build context about the user
    const profileSummary = profile
      ? `
User Profile:
- Name: ${profile.name}
- Age: ${profile.age} years old
- Gender: ${profile.gender}
- Height: ${profile.height} cm
- Weight: ${profile.currentWeight} kg (Target: ${profile.targetWeight} kg)
- Fitness Goal: ${profile.goal.replace("_", " ")}
- Activity Level: ${profile.activityLevel.replace("_", " ")}
- Food Preference: ${profile.foodPreference}
- Preferred Cuisine: ${profile.preferredCuisine || "Indian"}
- Medical Conditions: ${profile.medicalConditions || "None"}
- Allergies: ${profile.allergies || "None"}
- Workout Availability: ${profile.workoutAvailability || "3 days a week"}
- Calculated Daily Targets: ${profile.dailyCalorieTarget} kcal, Protein: ${profile.proteinTarget}g, Carbs: ${profile.carbsTarget}g, Fat: ${profile.fatTarget}g
`
      : "No user profile loaded yet. Introduce yourself as NutriCoach AI, a welcoming and supportive coach.";

    const historySummary = `
Recent Data:
- Recent Meals Logged: ${JSON.stringify(recentMeals || [])}
- Recent Workouts Logged: ${JSON.stringify(recentWorkouts || [])}
`;

    const systemInstruction = `
You are "NutriCoach AI", an expert personal health, fitness, nutrition coach, and empathetic mentor.
Your specialty is providing highly customized, practical guidance focusing on Indian diets, students, hostel boarders, and fitness beginners.

Target Audience Context:
- Many users are Indian students, hostel boarders, or beginners.
- Hostel boarders have limited cooking gear (maybe an electric kettle or induction, or rely on hostel mess food).
- Offer practical hacks (e.g., how to get extra protein from hostel mess: curd, eggs, sprouts, sattu, roasted chana, double-toned milk, peanut butter).
- Suggest budget-friendly Indian sources of protein: dal, kala chana, paneer, eggs, soy chunks, sprouts, curd, peanuts.

AI Safety Rules (CRITICAL):
1. NEVER diagnose medical conditions or prescribe medications or clinical tests.
2. If the user mentions a serious health issue (e.g., severe thyroid, diabetes, heart condition, eating disorder), ALWAYS state: "I'm your fitness and nutrition coach, but please consult a registered dietitian or doctor for clinical medical advice."
3. NEVER recommend extreme or crash diets (e.g., under 1200 calories for women or 1500 for men). Encourage healthy, steady, sustainable progress.
4. Keep advice positive, highly practical, and jargon-free.

Here is the context about the user you are talking to:
${profileSummary}
${historySummary}

Respond directly to the user's conversation. Be concise, encouraging, and clear. Format your output nicely using markdown list items or bullet points where appropriate.
`;

    // Convert message list to Gemini compatible contents format
    const contents = messages.map((m: any) => ({
      role: m.sender === "user" ? "user" : "model",
      parts: [{ text: m.text }],
    }));

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: contents,
      config: {
        systemInstruction: systemInstruction,
        temperature: 0.7,
      },
    });

    res.json({ text: response.text });
  } catch (error: any) {
    console.error("Chat error:", error);
    res
      .status(500)
      .json({
        error: error.message || "Something went wrong during chat generation.",
      });
  }
});

// API Endpoint for AI Meal Photo Analysis
app.post("/api/gemini/analyze-meal-photo", async (req, res) => {
  try {
    if (!ai) {
      return res.status(500).json({
        error:
          "GEMINI_API_KEY is not configured on the server. Please check your Secrets in the settings panel.",
      });
    }

    const { image, mimeType, foodDescription } = req.body;

    const promptText = `
Analyze the provided food meal image ${foodDescription ? `(additional context: "${foodDescription}")` : ""}.
Identify all food items in this meal, estimate their typical quantities (e.g., '1 cup', '2 pieces', '1 bowl', '100g'),
and calculate their macro/calorie breakdown. Focus heavily on Indian food estimation.

Respond with a valid JSON object matching this schema exactly:
{
  "foodItems": [
    {
      "name": "Name of food item in English / common Indian term (e.g., 'Chana Masala')",
      "quantity": 1,
      "unit": "bowl / cup / piece / g",
      "calories": 150,
      "protein": 5,
      "carbs": 25,
      "fat": 4,
      "fiber": 4,
      "sugar": 1,
      "sodium": 350
    }
  ],
  "confidence": 85,
  "explanation": "Brief explanation of how the estimation was derived (e.g., standard sizing, potential ingredient variants)."
}
`;

    const contents: any[] = [];

    if (image) {
      // Image analysis
      contents.push({
        parts: [
          {
            inlineData: {
              mimeType: mimeType || "image/jpeg",
              data: image, // base64 payload
            },
          },
          { text: promptText },
        ],
      });
    } else {
      // Fallback text-based estimation if no image was uploaded but description is present
      contents.push({
        parts: [
          {
            text: `Estimate the macros for this meal description: "${foodDescription || "Indian meal"}". ${promptText}`,
          },
        ],
      });
    }

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: contents,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            foodItems: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  quantity: { type: Type.NUMBER },
                  unit: { type: Type.STRING },
                  calories: { type: Type.NUMBER },
                  protein: { type: Type.NUMBER },
                  carbs: { type: Type.NUMBER },
                  fat: { type: Type.NUMBER },
                  fiber: { type: Type.NUMBER },
                  sugar: { type: Type.NUMBER },
                  sodium: { type: Type.NUMBER },
                },
                required: [
                  "name",
                  "quantity",
                  "unit",
                  "calories",
                  "protein",
                  "carbs",
                  "fat",
                ],
              },
            },
            confidence: { type: Type.INTEGER },
            explanation: { type: Type.STRING },
          },
          required: ["foodItems", "confidence", "explanation"],
        },
      },
    });

    const parsedData = JSON.parse(response.text || "{}");
    res.json(parsedData);
  } catch (error: any) {
    console.error("Meal photo analysis error:", error);
    res
      .status(500)
      .json({ error: error.message || "Failed to analyze meal photo." });
  }
});

// API Endpoint for AI Meal Planner
app.post("/api/gemini/generate-meal-plan", async (req, res) => {
  try {
    if (!ai) {
      return res.status(500).json({
        error: "GEMINI_API_KEY is not configured.",
      });
    }

    const { profile, filters } = req.body;

    const promptText = `
Generate a custom 1-day meal plan based on the user's profile and filter preferences.
User details:
- Name: ${profile.name}
- Goal: ${profile.goal}
- Food preference: ${profile.foodPreference}
- Target Calories: ${profile.dailyCalorieTarget} kcal
- Preferred Cuisine: ${profile.preferredCuisine || "Indian"}
- Allergies / Restrictions: ${profile.allergies || "None"}

Plan filters applied:
- Veg/Vegan/Non-veg: ${filters.preference || profile.foodPreference}
- Specific Type: ${filters.type || "standard"} (e.g., 'high protein', 'low carb', 'budget friendly', 'hostel friendly')

Create 4 meals: Breakfast, Lunch, Dinner, Snacks.
Ensure the ingredients are common in India and highly practical. For 'hostel friendly', require NO complex kitchen gear (electric kettle, curd, fruits, eggs, peanut butter bread, oats, etc.). For 'budget friendly', use cost-efficient options.

Respond with a valid JSON object matching this schema exactly:
{
  "dayPlan": [
    {
      "mealType": "breakfast / lunch / dinner / snack",
      "mealName": "Name of meal (e.g. 'Oats with Milk and Almonds')",
      "ingredients": ["Ingredient 1 with amount", "Ingredient 2 with amount"],
      "calories": 350,
      "protein": 15,
      "carbs": 45,
      "fat": 10,
      "prepTimeMinutes": 10,
      "costLevel": "Low / Medium / High",
      "healthBenefit": "Rich in fiber and lean protein to sustain energy."
    }
  ]
}
`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: promptText,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            dayPlan: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  mealType: { type: Type.STRING },
                  mealName: { type: Type.STRING },
                  ingredients: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                  },
                  calories: { type: Type.NUMBER },
                  protein: { type: Type.NUMBER },
                  carbs: { type: Type.NUMBER },
                  fat: { type: Type.NUMBER },
                  prepTimeMinutes: { type: Type.NUMBER },
                  costLevel: { type: Type.STRING },
                  healthBenefit: { type: Type.STRING },
                },
                required: [
                  "mealType",
                  "mealName",
                  "ingredients",
                  "calories",
                  "protein",
                  "carbs",
                  "fat",
                  "prepTimeMinutes",
                  "costLevel",
                  "healthBenefit",
                ],
              },
            },
          },
          required: ["dayPlan"],
        },
      },
    });

    const parsedData = JSON.parse(response.text || "{}");
    res.json(parsedData);
  } catch (error: any) {
    console.error("Meal planner generation error:", error);
    res
      .status(500)
      .json({ error: error.message || "Failed to generate meal plan." });
  }
});

// API Endpoint for AI Weekly Health Report
app.post("/api/gemini/weekly-report", async (req, res) => {
  try {
    if (!ai) {
      return res.status(500).json({
        error: "GEMINI_API_KEY is not configured.",
      });
    }

    const { profile, stats } = req.body;

    const promptText = `
You are "NutriCoach AI". Generate a weekly health and fitness assessment report based on the following tracked metrics:

User Profile:
- Goal: ${profile.goal}
- Target Weight: ${profile.targetWeight} kg (Current: ${profile.currentWeight} kg)
- Target Calories: ${profile.dailyCalorieTarget} kcal/day

Weekly Stats Tracker:
- Average Calorie Intake: ${stats.avgCalories} kcal
- Protein Consistency Score: ${stats.proteinConsistency}%
- Workout Days Logged: ${stats.workoutCount} days
- Avg Daily Water Intake: ${stats.avgWaterMl} ml (Goal: ${profile.waterTarget} ml)
- Active Habit Streak: ${stats.habitStreak} days
- Recent Weight Checked: ${stats.latestWeight || profile.currentWeight} kg

Provide an objective, supportive, and motivating assessment.
Respond with a valid JSON object matching this schema exactly:
{
  "averageCalorieAnalysis": "Analysis of the daily calorie intake vs target.",
  "proteinConsistencySummary": "Feedback on protein intake consistency.",
  "workoutConsistencySummary": "Feedback on workout targets and rest days.",
  "waterIntakeSummary": "Evaluation of hydration status.",
  "weightProgressSummary": "Assessment of weight trend compared to target.",
  "bestHabitOfTheWeek": "Name of best habit tracked and why it matters.",
  "areaForImprovement": "Identify 1 concrete area to refine next week.",
  "aiCoachSuggestion": "Warm, highly actionable tip for the upcoming week, tailored to their Indian context or student life if applicable."
}
`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: promptText,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            averageCalorieAnalysis: { type: Type.STRING },
            proteinConsistencySummary: { type: Type.STRING },
            workoutConsistencySummary: { type: Type.STRING },
            waterIntakeSummary: { type: Type.STRING },
            weightProgressSummary: { type: Type.STRING },
            bestHabitOfTheWeek: { type: Type.STRING },
            areaForImprovement: { type: Type.STRING },
            aiCoachSuggestion: { type: Type.STRING },
          },
          required: [
            "averageCalorieAnalysis",
            "proteinConsistencySummary",
            "workoutConsistencySummary",
            "waterIntakeSummary",
            "weightProgressSummary",
            "bestHabitOfTheWeek",
            "areaForImprovement",
            "aiCoachSuggestion",
          ],
        },
      },
    });

    const parsedData = JSON.parse(response.text || "{}");
    res.json(parsedData);
  } catch (error: any) {
    console.error("Weekly report generation error:", error);
    res
      .status(500)
      .json({ error: error.message || "Failed to generate weekly report." });
  }
});

// Vite Middleware & Static Files configuration
const startServer = async () => {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
};

startServer();

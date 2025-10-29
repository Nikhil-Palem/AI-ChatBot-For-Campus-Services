import express from "express";
import dotenv from "dotenv";
import { pool } from "./db.js";
// import { sendToDialogflow } from "./dialogflow.js";
import { sendToDialogflow } from "./dialogflow.js";
import cors from "cors";

dotenv.config();
const app = express();
app.use(express.json());
app.use(cors({ origin: "*" }));


const blockLocations = {
  "A": "Block A is at the entrance side near the main road, adjacent to the parking area.",
  "B": "Block B is to the left of Block A, near the central lawn.",
  "C": "Block C is behind Block B, along the west side pathway.",
  "D": "Block D is next to the playground, north of Block C.",
  "E": "Block E is near the cafeteria and open sports area, east side of campus.",
  "G": "Block G is opposite Block D, along the north-east wing.",
  "H": "Block H is near the hostel area, south-east of Block G.",
  "I": "Block I is the administrative block, at the center of the campus, easily visible from all sides."
};

// --- Chat Route ---
app.post("/chat", async (req, res) => {
  try {
    const { message, userId } = req.body;

    // 1. Send message to Dialogflow
    const dfResult = await sendToDialogflow(message);

    console.log("Intent Detected:", dfResult.intent);
    console.log("Intent parameters:", dfResult.parameters);
    // 2. Handle based on intent
    let reply = dfResult.responseText;

    if (dfResult.intent === "Get_Marks") {
      // Example intent: user asks “what is my marks?”
      const subject = dfResult.parameters.subject?.stringValue || null;

      console.log("subject param:", subject);

      let query = "SELECT subject, marks FROM marks WHERE student_id = $1";
      const params = [userId];

      if (subject) {
        query += " AND LOWER(subject) = LOWER($2)";
        params.push(subject);
      }

      const result = await pool.query(query, params);

      if (result.rows.length > 0) {
        if (subject) {
          reply = `Your marks in ${subject} are ${result.rows[0].marks}.`;
        } else {
          const marksList = result.rows
            .map((r) => `${r.subject}: ${r.marks}`)
            .join(", ");
          reply = `Here are your marks: ${marksList}`;
        }
      } else {
        reply = "I couldn’t find your marks data. Please check later.";
      }
    }

    if (dfResult.intent === "Campus_Navigation") {
      const block = dfResult.parameters.block_name?.stringValue?.toUpperCase();

      if (block && blockLocations[block]) {
        reply = blockLocations[block];
      } else {
        reply = "Sorry, I couldn't identify the block. Please specify a valid block (A, B, C, D, E, G, H, or I).";
      }
    }

    res.json({ reply });
  } catch (err) {
    console.error("Error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

// --- Sample login simulation ---
app.post("/login", async (req, res) => {
  const { email, password } = req.body;
  const user = await pool.query(
    "SELECT id, name FROM users WHERE email = $1 AND password = $2",
    [email, password]
  );
  if (user.rows.length === 0) {
    return res.status(401).json({ error: "Invalid credentials" });
  }
  res.json({ userId: user.rows[0].id, name: user.rows[0].name });
});

const PORT = process.env.PORT;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));

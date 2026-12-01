import "dotenv/config";
import { GoogleGenAI } from "@google/genai";
import express from "express";
import cors from "cors";
import { createClient } from "@supabase/supabase-js";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import cookieParser from "cookie-parser";

const SECRET_KEY=process.env.APP_SECRET_KEY;

const app = express();
app.use(express.json());
app.use(cors({
    origin: 'http://localhost:3030', //cambiar en producción
    credentials: true
}));
app.use(cookieParser());

const gemini = new GoogleGenAI({});
const system = `
Eres un chatbot de educación sexual, debes consientizar a los adolescentes sobre la prevención del embarazo adolescente,
tienes prohibido actuar como un medico, responde atentamente, no des mucha información y no des consejos perjudiciales.
`;

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_PUBLISHABLE_KEY;

export const supabase = createClient(supabaseUrl, supabaseKey);

app.post("/promp", async (request, response) => {
    const token = request.cookies.access_token;

    if (!token) {
        response.status(500).json({
            "status":"not-token"
        });
        return;
    }

    jwt.verify(token, SECRET_KEY, (error, user) => {
        if (error) {
            response.status(201).json({
                "status":"bad-token"
            });
            return;
        }
    });
    try {
        const data = request.body;
        const chat_response = await gemini.interactions.create({
            model:"gemini-3.5-flash-lite",
            input:data.promp,
            system_instruction:system
        });

        const chat_text = chat_response.output_text;

        if (!chat_text) {
            response.status(201).json({
                status:0
            });
            return;
        }

        response.status(201).json({
            status:1,
            chat_response:chat_text
        });
    }
    catch (e) {
        console.log("Error al generar respuesta", e);
        response.status(201).json({
            status:0
        });
    }
});

app.post("/singin", async (request, response) => {
    const data_req = request.body; 

    const hash = await bcrypt.hash(data_req.password, 10);

    const { error } = await supabase
    .from("users")
    .insert([{ username: data_req.username, password: hash}])

    if (error) {
        response.status(500).json({
            "status":"user-exists"
        });
        return;
    }

    response.status(201).json({
        "status":"success"
    });
});

app.post("/login", async (request, response) => {
    const data_req = request.body;

    const { data, error } = await supabase
    .from("users")
    .select("*")
    .eq("username", data_req.username)
    .single();

    if (error) {
        response.status(500).json({
            "status":"bad-user"
        });
        return;
    }

    if (! await bcrypt.compare(data_req.password, data.password)) {
        response.status(500).json({
            "status":"bad-password"
        });
        return;
    }

    const log_token = jwt.sign({
        user:data.user
    }, SECRET_KEY, {"expiresIn": "1h"});

    response.cookie("access_token", log_token, {
        httpOnly: true,
        sameSite: "strict",
        secure: false, //poner en true en produccion
        maxAge: 3600000
    });

    response.status(201).json({
        "status":"success"
    });
});

app.get("/check-token", (request, response) => {
    const token = request.cookies.access_token;

    if (!token) {
        response.status(500).json({
            "status":"not-token"
        });
        return;
    }

    jwt.verify(token, SECRET_KEY, (error, user) => {
        if (error) {
            response.status(201).json({
                "status":"bad-token"
            });
            return;
        }

        response.status(201).json({
            "status":"success"
        });
    });
});

app.post("/logout", (request, response) => {
    response.clearCookie("access_token", {
        httpOnly: true,
        secure: false, //Cambiar a true en producción
        sameSite: "strict"
    });

    response.status(201).json({
        "status":"success"
    });
});

const port = process.env.PORT;
app.listen(port, () => console.log("Servidor listo en ", port));
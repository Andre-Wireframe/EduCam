import "dotenv/config";
import { GoogleGenAI } from "@google/genai";
import express from "express";
import cors from "cors";
import { createClient } from "@supabase/supabase-js";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import cookieParser from "cookie-parser";
import multer from "multer";
import path from "path";
import fs from "fs/promises";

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

const files_allowed = ["image/jpeg", "image/png"];
const multerUpload = multer({
    storage: multer.diskStorage({
        destination: "uploads",
        filename: (request, file, cb) => {
            const name = Date.now() + path.extname(file.originalname);
            cb(null, name)
        }
    }),
    fileFilter: (request, file, cb) => {
        if (files_allowed.includes(file.mimetype)) {
            cb(null, true);
        }
        else {
            cb(new Error("Solo jpeg y png"));
        }
    },
    limits: {
        fieldSize:100000000
    }
});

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
        user:data.username,
        type:data.admin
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

    jwt.verify(token, SECRET_KEY, (error, decoded) => {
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

app.get("/blog", async (request, response) => {
    const token = request.cookies.access_token;

    if (token) {
        jwt.verify(token, SECRET_KEY, async (error, decoded) => {
            if (error) {
                response.status(500).json({
                    "status":0
                });
                return;
            }

            if (decoded.type) {
                const { data, error } = await supabase
                .from("blog")
                .select("*")
                .eq("user", decoded.user);

                if(error) {
                    response.status(500).json({
                        "status":0
                    });
                    return;
                }

                response.status(201).json({
                    "status":"admin",
                    "user":decoded.user,
                    "data":data
                });
                return;
            }

            const { data, error: error_db } = await supabase
            .from("blog")
            .select("*");

            if (error_db) {
                response.status(500).json({
                    "status":0
                });
                return;
            }

            response.status(201).json({
                "status":1,
                "data":data
            });
        });
        return;
    }

    const { data, error } = await supabase
    .from("blog")
    .select("*");

    if (error) {
        response.status(500).json({
            "status":0
        });
        return;
    }

    response.status(201).json({
        "status":1,
        "data":data
    });
});

app.post("/add-blog", multerUpload.single("img"), async (request, response) => {
    const token = request.cookies.access_token;
    let user_1;

    jwt.verify(token, SECRET_KEY, (error, decoded) => {
        if (error) {
            response.status(500).json({
                "status":"bad-token"
            });
            return;
        }

        user_1 = decoded.user;
    });

    const data = request.body;
    const file = request.file;

    const { error } = await supabase
    .from("blog")
    .insert([{
        user: user_1, title: data.title, content: data.content, image: file.filename
    }]);

    if (error) {
        console.log(error);
        response.status(500).json({
            "status":0
        });
        return;
    }

    response.status(201).json({
        "status":1
    });
});

app.post("/eliminar", async(request, response) => {
    const token = request.cookies.access_token;

    if (!token) {
        response.status(500).json({
            "status":"not-token"
        });
        return;
    }

    jwt.verify(token, SECRET_KEY, async (error, decoded) => {
        if (error) {
            response.status(201).json({
                "status":"bad-token"
            });
            return;
        }

        if (!decoded.type) {
            response.status(500).json({
                "status":0
            });
            return;
        }

        const data = request.body;
        const id = data.id;
        const route = data.route;

        const { error: error_db } = await supabase
        .from("blog")
        .delete()
        .eq("id", id);

        if (error_db) {
            response.status(500).json({
                "status":0
            });
            console.log(error_db);
            return;
        }

        await fs.rm(`./uploads/${route}`, { force:true });

        response.status(201).json({
            "status":1
        });
    });
});

const port = process.env.PORT;
app.listen(port, () => console.log("Servidor listo en ", port));
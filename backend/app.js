import express from "express";
import path from "path";
import cors from "cors"
import { upload } from "./multer.middlewares.js"
import fs from "fs-extra"
import ffmpegInstaller from "@ffmpeg-installer/ffmpeg";
import ffprobeInstaller from "@ffprobe-installer/ffprobe";
import ffmpeg from "fluent-ffmpeg";




ffmpeg.setFfmpegPath(ffmpegInstaller.path);
ffmpeg.setFfprobePath(ffprobeInstaller.path);



const app = express();

app.use(express.json());
app.use(express.urlencoded({ limit: "16kb", extended: true }))
app.use(express.static("video"))

app.use(cors({
    origin: "https://shruti-ai-weld.vercel.app",
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ['Content-Type', 'Authorization']
}))

// Video directory
const VIDEO_DIR = path.join(process.cwd(), "videos");
const DATA_FILE = path.join(process.cwd(), "videoData.json");


// Commands mapping




app.post("/api/text-to-sign", async (req, res) => {
    const text = req.body.text?.toLowerCase();
    console.log(text);

    console.log("Received:", text);
    const COMMANDS = JSON.parse(await fs.readFile(DATA_FILE, "utf8"));
    console.log(COMMANDS);


    // Match command

    const fileName = COMMANDS[text];
    console.log(fileName);
    const filePath = path.join(VIDEO_DIR, fileName);
    if (fs.exists(filePath)) {
        res.setHeader("Content-Type", "video/mp4");
        res.setHeader("Content-Type", "video/webm");
        res.setHeader("Content-Disposition", `attachment; filename=${fileName}`);
        return res.sendFile(filePath);

    } else {

        return res.json({ error: `File not found: ${fileName}` });
    }


    return res.json({ status: "error", message: "No matching video found" });
});





app.post(
    "/api/storeVideo",
    upload.fields([{ name: "video", maxCount: 1 }]),
    async (req, res) => {
        try {
            if (!req.files || !req.files.video) {
                return res.status(400).json({ error: "No video uploaded" });
            }

            const file = req.files.video[0];     // uploaded file
            const inputPath = file.path;         // temp uploaded file path
            const baseName = file.originalname.replace(path.extname(file.originalname), "");
            const finalFileName = `${baseName}.mp4`;
            const outputPath = path.join(VIDEO_DIR, finalFileName);

            console.log("🔄 Converting:", inputPath, "→", outputPath);

            // Start conversion
            ffmpeg(inputPath)
                .outputOptions([
                    "-c:v libx264",
                    "-preset fast",
                    "-crf 22",
                    "-c:a aac"
                ])
                .save(outputPath)
                .on("end", async () => {
                    console.log("✅ Conversion complete!");

                    // Delete temp file (.webm or whatever was uploaded)

                    // Update JSON file
                    let jsonData = {};
                    if (await fs.exists(DATA_FILE)) {
                        jsonData = JSON.parse(await fs.readFile(DATA_FILE, "utf8"));
                    }

                    jsonData[baseName] = finalFileName;

                    await fs.writeFile(DATA_FILE, JSON.stringify(jsonData, null, 2));

                    return res.json({
                        status: "ok",
                        message: "Video converted & saved successfully",
                        saved: { key: baseName, file: finalFileName }
                    });
                })
                .on("error", async (err) => {
                    console.error("❌ FFmpeg error:", err);
                    return res.status(500).json({ error: "Conversion failed" });
                });
        } catch (err) {
            await fs.remove(inputPath);
            console.error("❌ Server error:", err);
            return res.status(500).json({ error: "Server error" });
        }
    }
);




// Start server
app.listen(8000, () => {
    console.log("🎉 Server running on http://localhost:8000");
});

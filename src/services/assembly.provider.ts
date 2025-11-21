import axios from "axios";
import fs from "fs";

export interface AssemblyWord {
  text: string;
  start: number; // ms
  end: number;   // ms
  confidence?: number;
  speaker?: string | null;
}

export interface AssemblyResult {
  text: string;
  words?: AssemblyWord[];
  raw?: any;
}

const BASE = "https://api.assemblyai.com/v2";

export class AssemblyProvider {
  static async uploadAudioFile(audioFilePath: string, apiKey: string): Promise<string> {
    if (!fs.existsSync(audioFilePath)) throw new Error(`Audio file not found: ${audioFilePath}`);
    const readStream = fs.createReadStream(audioFilePath);
    const res = await axios.post(`${BASE}/upload`, readStream, {
      headers: {
        authorization: apiKey,
        "transfer-encoding": "chunked",
        "content-type": "application/octet-stream",
      },
      maxContentLength: Infinity,
      maxBodyLength: Infinity,
    });
    if (!res?.data?.upload_url) throw new Error("AssemblyAI upload did not return upload_url");
    return res.data.upload_url;
  }

  static async createTranscriptJob(audioUrl: string, apiKey: string) {
    const body = {
      audio_url: audioUrl,
      speech_model: "best",
      format_text: true,
      punctuate: true
    };
    const res = await axios.post(`${BASE}/transcript`, body, {
      headers: { authorization: apiKey, "content-type": "application/json" }
    });
    return res.data;
  }

  static async pollTranscript(transcriptId: string, apiKey: string, pollIntervalMs = 1500) {
    while (true) {
      const statusRes = await axios.get(`${BASE}/transcript/${transcriptId}`, {
        headers: { authorization: apiKey }
      });
      const data = statusRes.data;
      if (data.status === "completed") return data;
      if (data.status === "error") throw new Error("AssemblyAI transcription failed: " + (data.error || JSON.stringify(data)));
      await new Promise((r) => setTimeout(r, pollIntervalMs));
    }
  }

  static async transcribeAudioFileWithWords(audioFilePath: string): Promise<AssemblyResult> {
    const apiKey = process.env.ASSEMBLYAI_API_KEY;
    if (!apiKey) throw new Error("ASSEMBLYAI_API_KEY missing in env");
    try {
      const audioUrl = await this.uploadAudioFile(audioFilePath, apiKey);
      const create = await this.createTranscriptJob(audioUrl, apiKey);
      const final = await this.pollTranscript(create.id, apiKey);
      const words = Array.isArray(final.words) ? final.words.map((w: any) => ({
        text: w.text, start: w.start, end: w.end, confidence: w.confidence, speaker: w.speaker ?? null
      })) : undefined;
      return { text: final.text || "", words, raw: final };
    } catch (err: any) {
      if (err?.response?.data) throw new Error("AssemblyAI error: " + JSON.stringify(err.response.data));
      throw err;
    }
  }
}

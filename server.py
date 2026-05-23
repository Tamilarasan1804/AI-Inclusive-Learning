from flask import Flask, jsonify, request, redirect, url_for

import requests
from flask_cors import CORS
import torch
from transformers import pipeline, BertTokenizer, BertForSequenceClassification
import requests
import xml.etree.ElementTree as ET

# ------------------- sFlask App -------------------
app = Flask(__name__)
CORS(app)

# ------------------- News API -------------------
API_KEY = "6645c70a-e5b7-42bf-90ff-58fedef080c5"

# ------------------- Summarizer -------------------
# Replace with your Colab Ngrok URL
NGROK_URL = "https://topical-nonsticky-darnell.ngrok-free.dev/summarize"

def get_summary_from_ngrok(text: str) -> str:
    """
    Sends text to the Colab-hosted summarization API and returns the summary string.
    """
    payload = {"text": text}
    try:
        response = requests.post(NGROK_URL, json=payload, timeout=60)
        response.raise_for_status()
        result = response.json()
        # Colab API returns: [{"summary_text": "..." }]
        return result[0]["summary_text"] if result else "No summary returned"
    except Exception as e:
        print("Error calling Ngrok API:", e)
        return "Error generating summary"

# ------------------- Mind Map Generator -------------------
# ------------------- Mind Map Generator -------------------
# Your ngrok link to Colab
MINDMAP_URL = "https://zipppier-unrudely-polly.ngrok-free.dev/generate_mindmap"

def get_mindmap_from_colab(text: str):
    """
    Sends text to the Colab mindmap generator API and ensures cleaned output.
    """
    payload = {"text": text}
    try:
        response = requests.post(MINDMAP_URL, json=payload, timeout=120)
        response.raise_for_status()
        result = response.json()

        # Extract the mindmap output
        mindmap_raw = result.get("mindmap", "No mindmap returned")

        # 🧩 Clean up: ensure valid JSON + unique keywords
        import json, re
        try:
            parsed = json.loads(mindmap_raw)
            for key in parsed:
                # remove duplicates and keep max 5
                parsed[key] = list(dict.fromkeys(parsed[key]))[:5]
            cleaned = json.dumps(parsed, indent=2)
        except Exception:
            # fallback if mindmap_raw isn’t JSON
            unique_words = []
            for word in re.findall(r'\b\w+\b', mindmap_raw):
                if word not in unique_words:
                    unique_words.append(word)
            cleaned = json.dumps({"root": unique_words[:5]}, indent=2)

        return cleaned

    except Exception as e:
        print("❌ Error calling Colab mindmap API:", e)
        return "Error generating mindmap"


@app.route("/api/mindmap", methods=["POST"])
def generate_mindmap():
    """
    API endpoint for generating a cleaned mindmap from text input.
    """
    data = request.json
    if "text" not in data or not data["text"].strip():
        return jsonify({"error": "No text provided"}), 400

    text = data["text"]
    mindmap_output = get_mindmap_from_colab(text)

    return jsonify({"mindmap": mindmap_output})

# ------------------- Voice Navigation Intent Model -------------------
MODEL_PATH = r"C:\Users\asvaj\Downloads\bert_intent_model-20250927T184318Z-1-001\bert_intent_model"
intent_tokenizer = BertTokenizer.from_pretrained(MODEL_PATH)
intent_model = BertForSequenceClassification.from_pretrained(MODEL_PATH)
intent_model.eval()

# ------------------- Routes -------------------

# ✅ News Fetch
@app.route("/api/news")
def get_news():
    search_query = request.args.get("q", "")
    url = "https://newsapi.ai/api/v1/article/getArticles"
    params = {
        "apiKey": API_KEY,
        "sourceLocationUri": "http://en.wikipedia.org/wiki/India",
        "lang": "eng",
        "action": "getArticles",
        "articlesPage": 1,
        "articlesCount": 10,
        "articlesSortBy": "date",
        "articlesSortByAsc": "false",
    }
    if search_query.strip():
        params["keyword"] = search_query.strip()

    response = requests.get(url, params=params)
    news_data = response.json()
    results = news_data.get("articles", {}).get("results", [])
    simplified = []
    for item in results:
        if isinstance(item, dict):
            simplified.append({
                "title": item.get("title", ""),
                "description": item.get("body", ""),
                "link": item.get("url", ""),
            })
    return jsonify(simplified)

# ✅ Summarization
@app.route("/api/summarize", methods=["POST"])
def summarize_text():
    data = request.json
    if "text" not in data or not data["text"].strip():
        return jsonify({"error": "No text provided"}), 400

    text = data["text"]
    summary = get_summary_from_ngrok(text)
    return jsonify({"summary": summary})

# ✅ Voice Command Intent
@app.route("/api/intent", methods=["POST", "OPTIONS"])
def predict_intent():
    if request.method == "OPTIONS":
        return "", 200  # handle preflight CORS

    data = request.json
    text = data.get("text", "").strip()
    if not text:
        return jsonify({"predicted_intent": "NO_INPUT", "text": text})
    
    inputs = intent_tokenizer(text, return_tensors="pt", padding=True, truncation=True)
    with torch.no_grad():
        outputs = intent_model(**inputs)
    
    predicted_idx = torch.argmax(outputs.logits, dim=-1).item()
    predicted_label = intent_model.config.id2label[predicted_idx]

    # ✅ Optional: print for debugging
    print(f"Voice command captured: '{text}' -> Predicted intent: {predicted_label}")

    return jsonify({
        "text": text,
        "predicted_intent": predicted_label
    })

# ------------------- Run App -------------------
if __name__ == "__main__":  # ✅ use double underscores
    app.run(port=5000, debug=True)

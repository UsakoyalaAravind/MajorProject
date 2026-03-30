from flask import Flask, request, jsonify

app = Flask(__name__)

@app.route('/', methods=['GET'])
def health_check():
    return jsonify({"status": "AI Model Service is running successfully"}), 200


def run_inference(text, level, model_type):
    print(f"--- AI MODEL: Received request for '{model_type}' at level '{level}' ---")

    if model_type == 'summarize':
        if level.lower() in ["5th class", "10th class"]:
            return { "summary_title": "Simple Summary from REAL AI", "summary_points": ["Plants need sun.", "Plants make air."] }
        else:
            return { "summary_title": "Advanced Summary from REAL AI", "summary_points": ["Photosynthesis converts light energy.", "The Calvin Cycle produces glucose."] }

    elif model_type == 'quiz':
        if level.lower() in ["5th class", "10th class"]:
            return { "quiz_title": "Simple Quiz from REAL AI", "questions": [{"question_text": "What color are plants?", "options": ["Green", "Blue"], "correct_answer": "Green"}] }
        else:
            return { "quiz_title": "Advanced Quiz from REAL AI", "questions": [{"question_text": "What is the primary output of the Calvin Cycle?", "options": ["Glucose", "Oxygen"], "correct_answer": "Glucose"}] }
    
    else:
        return {"error": "Unknown model type requested."}


@app.route('/predict', methods=['POST'])
def predict():
    try:
        data = request.get_json()
        if not all(key in data for key in ['text', 'level', 'model_type']):
            return jsonify({"error": "Missing required data: text, level, or model_type"}), 400

        result = run_inference(data['text'], data['level'], data['model_type'])

        return jsonify(result), 200

    except Exception as e:
        print(f"Error during prediction: {e}")
        return jsonify({"error": "An internal server error occurred in the AI service."}), 500

if __name__ == '__main__':
    app.run(debug=True, port=8000)


# python ai_server.py
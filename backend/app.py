import joblib
import pandas as pd
from flask import Flask, request, jsonify
from flask_cors import CORS

# --- Load the model and encoders when the server starts ---
try:
    payload = joblib.load("../dist/model/loan_model_xgb.pkl")
    best_model = payload["model"]
    encoders = payload["encoders"]
    feature_cols = payload["feature_cols"]
    print("Model loaded successfully.")
except FileNotFoundError:
    print("Error: The model file was not found. Please check the path.")
    exit()

# --- Initialize the Flask app ---
app = Flask(__name__)
CORS(app)

# --- Define the prediction API endpoint ---
@app.route('/predict', methods=['POST'])
def predict():
    try:
        data = request.get_json()
        
        # --- FIX: Convert numerical inputs to a numeric type ---
        data['ApplicantIncome'] = float(data['ApplicantIncome'])
        data['CoapplicantIncome'] = float(data['CoapplicantIncome'])
        data['LoanAmount'] = float(data['LoanAmount'])
        
        # Preprocess the incoming data
        df = pd.DataFrame([data])
        
        for col, encoder in encoders.items():
            if col in df.columns:
                if data.get(col) in encoder.classes_:
                    df[col] = encoder.transform(df[col])
                else:
                    return jsonify({"error": f"Invalid value for '{col}'."}), 400
        
        input_data = df[feature_cols]

        # Make the prediction and get the confidence score
        prediction_result = best_model.predict(input_data)[0]
        confidence_score = best_model.predict_proba(input_data)[0][1]

        result = "Approved" if prediction_result == 1 else "Rejected"

        return jsonify({
            "result": result,
            "confidence": f"{confidence_score:.2%}"
        })

    except Exception as e:
        return jsonify({"error": str(e)}), 400

# --- Run the server ---
if __name__ == '__main__':
    app.run(debug=True, port=5000)
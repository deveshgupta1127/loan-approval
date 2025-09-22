import { useState } from 'react';
import './index.css';

function App() {
  const [formData, setFormData] = useState({
    Gender: 'Male',
    Married: 'Yes',
    Education: 'Graduate',
    Self_Employed: 'No',
    ApplicantIncome: 5000,
    CoapplicantIncome: 0,
    LoanAmount: 150,
    Loan_Amount_Term: 360,
    Credit_History: 1,
    Property_Area: 'Urban',
  });
  const [prediction, setPrediction] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handlePredict = async () => {
    setIsLoading(true);
    setError(null);
    setPrediction(null);

    try {
      const response = await fetch('http://127.0.0.1:5000/predict', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Something went wrong');
      }

      const result = await response.json();
      setPrediction(result);

    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const formFields = [
    { label: "Gender", name: "Gender", type: "select", options: ["Male", "Female"] },
    { label: "Married", name: "Married", type: "select", options: ["Yes", "No"] },
    { label: "Education", name: "Education", type: "select", options: ["Graduate", "Not Graduate"] },
    { label: "Self Employed", name: "Self_Employed", type: "select", options: ["Yes", "No"] },
    { label: "Applicant Income", name: "ApplicantIncome", type: "number" },
    { label: "Co-applicant Income", name: "CoapplicantIncome", type: "number" },
    { label: "Loan Amount", name: "LoanAmount", type: "number" },
    { label: "Loan Term", name: "Loan_Amount_Term", type: "select", options: ["10 years", "15 years", "20 years", "25 years", "30 years"] },
    { label: "Credit History", name: "Credit_History", type: "select", options: ["good", "poor"] },
    { label: "Property Area", name: "Property_Area", type: "select", options: ["Urban", "Semi Urban", "Rural"] }
  ];

  return (
    <div className="container">
      <h1>AI Loan Predictor</h1>
      <p>Enter loan applicant details below:</p>
      <div className="form-grid">
        {formFields.map(field => (
          <div key={field.name} className="form-field">
            <label>{field.label}:</label>
            {field.type === "select" ? (
              <select
                name={field.name}
                value={formData[field.name]}
                onChange={handleChange}
              >
                {field.options.map(option => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            ) : (
              <input
                type={field.type}
                name={field.name}
                value={formData[field.name]}
                onChange={handleChange}
              />
            )}
          </div>
        ))}
      </div>
      <button onClick={handlePredict} disabled={isLoading}>
        {isLoading ? 'Predicting...' : 'Get Prediction'}
      </button>
      {prediction && (
        <div className="result-card">
          <h2>Prediction Result:</h2>
          <p>Loan Status: **{prediction.result}**</p>
          <p>Confidence: {prediction.confidence}</p>
        </div>
      )}
      {error && <p className="error-message">Error: {error}</p>}
    </div>
  );
}

export default App;
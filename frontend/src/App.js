import React, { useState } from 'react';
import './App.css';

function App() {
  const [selectedFile, setSelectedFile] = useState(null);
  const [skills, setSkills] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleFileChange = (event) => {
    setSelectedFile(event.target.files[0]);
    setSkills([]); // Clear previous skills
    setError('');   // Clear previous error
  };

  const parseResume = async () => {
    if (!selectedFile) {
      setError('Please select a resume file.');
      return;
    }

    setLoading(true);
    setSkills([]);
    setError('');

    const formData = new FormData();
    formData.append('resume', selectedFile);

    try {
      // The fetch URL is relative because Flask serves the React app from the same origin.
      const response = await fetch('/parse_resume', {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();

      if (response.ok) {
        if (data.skills && Array.isArray(data.skills) && data.skills.length > 0) {
          setSkills(data.skills);
        } else {
          // Handle cases where backend successfully processes but finds no skills
          setError(data.message || 'No specific skills found in the resume.');
        }
      } else {
        setError(data.error || 'An error occurred during parsing.');
      }
    } catch (err) {
      console.error('Network or parsing error:', err);
      setError('An unexpected error occurred. Please check your network connection and ensure the backend is running.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="App">
      <div className="container">
        <h1>Fresher Resume Skill Parser with Gemini AI</h1>

        <div className="upload-section">
          <p>Upload a fresher's resume (PDF or DOCX) to extract key skills.</p>
          <input
            type="file"
            id="resumeFile"
            accept=".pdf,.docx"
            onChange={handleFileChange}
          />
          <button onClick={parseResume} disabled={loading}>
            {loading ? 'Parsing...' : 'Parse Resume'}
          </button>
          {loading && <div className="loading">Loading... Please wait.</div>}
          {error && <div className="error-message">{error}</div>}
        </div>

        {skills.length > 0 && (
          <div className="result-section">
            <h2>Extracted Skills:</h2>
            <ul className="skills-list">
              {skills.map((skill, index) => (
                <li key={index}>{skill}</li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
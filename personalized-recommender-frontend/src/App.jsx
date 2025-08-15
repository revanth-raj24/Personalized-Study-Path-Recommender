import React, { useState } from 'react';

function App() {
  // State to hold form data
  const [name, setName] = useState('');
  const [goal, setGoal] = useState('');
  const [level, setLevel] = useState('Beginner'); // Default level
  
  // State to hold the result from the API
  const [learningPath, setLearningPath] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  // Handle form submission
  const handleSubmit = async (event) => {
    event.preventDefault(); // Prevent the default form submission
    setIsLoading(true);
    setError(null);
    setLearningPath(null);

    try {
      // Make a POST request to the backend's dynamic_path endpoint
      const response = await fetch('http://localhost:8000/dynamic_path/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        // Send the form data in the request body
        body: JSON.stringify({ name, goal, level }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      setLearningPath(data); // Store the received path data
      
    } catch (e) {
      setError('Failed to fetch learning path. Please check your backend.');
      console.error('Fetch error:', e);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 p-8 flex flex-col items-center">
      <header className="text-center mb-10">
        <h1 className="text-4xl font-extrabold text-blue-600">
          Personalized Study Path Recommender
        </h1>
        <p className="mt-2 text-lg text-gray-600">
          Tell us about your goals and we'll generate a custom learning path for you.
        </p>
      </header>

      {/* Input Form */}
      <div className="w-full max-w-xl bg-white p-8 rounded-lg shadow-xl">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-gray-700">Name</label>
            <input
              id="name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1 block w-full border-gray-300 rounded-md shadow-sm p-2 border focus:ring-blue-500 focus:border-blue-500"
              required
            />
          </div>
          <div>
            <label htmlFor="goal" className="block text-sm font-medium text-gray-700">Your Learning Goal</label>
            <textarea
              id="goal"
              value={goal}
              onChange={(e) => setGoal(e.target.value)}
              rows="3"
              className="mt-1 block w-full border-gray-300 rounded-md shadow-sm p-2 border focus:ring-blue-500 focus:border-blue-500"
              placeholder="e.g., Become a data scientist proficient in deep learning"
              required
            ></textarea>
          </div>
          <div>
            <label htmlFor="level" className="block text-sm font-medium text-gray-700">Current Knowledge Level</label>
            <select
              id="level"
              value={level}
              onChange={(e) => setLevel(e.target.value)}
              className="mt-1 block w-full border-gray-300 rounded-md shadow-sm p-2 border focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
            </select>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className={`w-full py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white ${
              isLoading ? 'bg-gray-400 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500'
            }`}
          >
            {isLoading ? 'Generating...' : 'Generate Path'}
          </button>
        </form>
      </div>

      {/* Result Display */}
      {isLoading && (
        <div className="mt-8">
          <p className="text-gray-600">Generating your personalized path...</p>
        </div>
      )}

      {error && (
        <div className="mt-8 text-center text-red-500">
          <p>Error: {error}</p>
        </div>
      )}
      
      {learningPath && (
        <div className="mt-8 w-full max-w-xl bg-white p-8 rounded-lg shadow-xl">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">
            Path for {learningPath.name} ({learningPath.level})
          </h2>
          <p className="text-gray-700 mb-4">
            Goal: "{learningPath.goal}"
          </p>
          <div className="bg-gray-50 p-4 rounded-md">
             <h3 className="text-xl font-semibold mb-2">Recommended Path:</h3>
             {/* We'll assume the path is a string with newlines or a numbered list from the API */}
             <pre className="whitespace-pre-wrap font-sans text-gray-800">
               {learningPath.path}
             </pre>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
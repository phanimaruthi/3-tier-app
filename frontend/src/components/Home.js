import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import API_URL from '../config/api';

const ICONS = { docker: '🐳', kubernetes: '☸️', jenkins: '🧑‍🔧', linux: '🐧', aws: '☁️' };

function Home() {
  const [topics, setTopics] = useState([]);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTopics = async () => {
      try {
        const response = await fetch(`${API_URL}/topics`, { headers: { Accept: 'application/json' } });
        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
        setTopics(await response.json());
      } catch (err) {
        console.error('Error fetching topics:', err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchTopics();
  }, []);

  return (
    <div>
      <header className="bg-gradient-to-br from-indigo-600 via-indigo-700 to-purple-700 text-white">
        <div className="container mx-auto px-4 py-14 text-center">
          <h1 className="text-4xl md:text-5xl font-extrabold mb-3">DevOps Learning Platform</h1>
          <p className="text-lg text-indigo-100 max-w-2xl mx-auto">
            Test your skills with quick quizzes, then review every mistake to learn the right answer.
          </p>
        </div>
      </header>

      <main className="container mx-auto px-4 py-10">
        {loading && <p className="text-center text-gray-500 animate-pulse">Loading topics...</p>}

        {error && (
          <div className="max-w-xl mx-auto bg-red-50 border border-red-200 text-red-700 px-5 py-4 rounded-xl">
            <p className="font-medium">Error loading topics: {error}</p>
            <p className="text-sm mt-1">Please make sure the backend server is running on port 8000.</p>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {topics.map((topic) => (
            <div
              key={topic.id}
              className="bg-white rounded-2xl shadow-md hover:shadow-xl hover:-translate-y-1 transition-all p-6 flex flex-col"
            >
              <div className="text-4xl mb-3">{ICONS[topic.id] || '📘'}</div>
              <h2 className="text-xl font-bold text-gray-800 mb-1">{topic.title}</h2>
              <p className="text-gray-600 text-sm mb-5 flex-1">{topic.description}</p>
              <Link
                to={`/quiz/${topic.id}`}
                className="text-center bg-indigo-600 text-white px-5 py-2 rounded-lg hover:bg-indigo-700 transition-colors font-medium"
              >
                Start Quiz →
              </Link>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}

export default Home;

import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import API_URL from '../config/api';

const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];

function Quiz() {
  const { topic } = useParams();
  const navigate = useNavigate();
  const [quiz, setQuiz] = useState(null);
  const [answers, setAnswers] = useState({}); // { questionId: optionText }
  const [current, setCurrent] = useState(0);
  const [result, setResult] = useState(null);
  const [filter, setFilter] = useState('mistakes');
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const fetchQuiz = useCallback(async () => {
    try {
      setLoading(true);
      setResult(null);
      const response = await fetch(`${API_URL}/quiz/${topic}`);
      if (!response.ok) throw new Error('Failed to fetch quiz');
      const data = await response.json();
      setQuiz(data);
      setAnswers({});
      setCurrent(0);
      setError(null);
    } catch (err) {
      console.error('Error fetching quiz:', err);
      setError('Failed to load quiz. Please make sure the backend is running.');
    } finally {
      setLoading(false);
    }
  }, [topic]);

  useEffect(() => {
    fetchQuiz();
  }, [fetchQuiz]);

  const handleSubmit = async () => {
    try {
      setSubmitting(true);
      const response = await fetch(`${API_URL}/quiz/submit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic,
          // include skipped questions as null so they count as wrong
          answers: Object.fromEntries(quiz.questions.map((q) => [q.id, answers[q.id] ?? null])),
        }),
      });
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to submit quiz');
      }
      const data = await response.json();
      // keep the on-screen question order in the review
      const order = quiz.questions.map((q) => q.id);
      data.review.sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id));
      setResult(data);
      setFilter(data.correct < data.total ? 'mistakes' : 'all');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      console.error('Error submitting quiz:', err);
      setError('Failed to submit quiz. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const Shell = ({ children }) => (
    <div className="container mx-auto px-4 py-8 max-w-3xl">{children}</div>
  );

  if (loading) {
    return (
      <Shell>
        <div className="text-center text-gray-500 py-20 animate-pulse">Loading quiz...</div>
      </Shell>
    );
  }

  if (error) {
    return (
      <Shell>
        <div className="bg-red-50 border border-red-200 text-red-700 px-6 py-5 rounded-xl">
          <p className="font-medium">{error}</p>
          <button
            onClick={() => navigate('/')}
            className="mt-4 bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700"
          >
            Return to Home
          </button>
        </div>
      </Shell>
    );
  }

  if (!quiz || quiz.questions.length === 0) {
    return (
      <Shell>
        <div className="bg-white rounded-xl shadow p-10 text-center">
          <p className="text-gray-600 mb-4">No questions available for this topic yet.</p>
          <button onClick={() => navigate('/')} className="bg-indigo-600 text-white px-5 py-2 rounded-lg">
            Back to Home
          </button>
        </div>
      </Shell>
    );
  }

  /* ---------- Results + mistakes review ---------- */
  if (result) {
    const pct = Math.round(result.score);
    const wrong = result.total - result.correct;
    const tone =
      pct >= 80 ? ['text-green-600', 'Great job!'] :
      pct >= 50 ? ['text-amber-600', 'Good effort, keep practising!'] :
                  ['text-red-600', 'Review the mistakes below and try again.'];
    const shown = result.review.filter((r) => (filter === 'mistakes' ? !r.is_correct : true));

    return (
      <Shell>
        <h1 className="text-2xl font-bold text-gray-800 mb-4">{quiz.title} – Results</h1>
        <div className="bg-white rounded-2xl shadow-md p-8 text-center mb-6">
          <p className={`text-6xl font-extrabold ${tone[0]}`}>{pct}%</p>
          <p className="mt-2 text-gray-700 font-medium">{tone[1]}</p>
          <div className="flex justify-center gap-4 mt-5 text-sm">
            <span className="px-3 py-1 rounded-full bg-green-100 text-green-700">✔ {result.correct} correct</span>
            <span className="px-3 py-1 rounded-full bg-red-100 text-red-700">✘ {wrong} wrong</span>
            <span className="px-3 py-1 rounded-full bg-gray-100 text-gray-700">{result.total} total</span>
          </div>
          <div className="flex justify-center gap-3 mt-6">
            <button onClick={fetchQuiz} className="bg-indigo-600 text-white px-5 py-2 rounded-lg hover:bg-indigo-700 transition-colors">
              Retake with new questions
            </button>
            <button onClick={() => navigate('/')} className="bg-gray-200 text-gray-800 px-5 py-2 rounded-lg hover:bg-gray-300 transition-colors">
              Back to Home
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between mb-3">
          <h2 className="text-xl font-semibold text-gray-800">Answer review</h2>
          <div className="inline-flex rounded-lg bg-gray-200 p-1 text-sm">
            {[['mistakes', `Mistakes (${wrong})`], ['all', `All (${result.total})`]].map(([key, label]) => (
              <button
                key={key}
                onClick={() => setFilter(key)}
                className={`px-3 py-1 rounded-md transition-colors ${
                  filter === key ? 'bg-white shadow text-gray-900' : 'text-gray-600'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {shown.length === 0 && (
          <div className="bg-green-50 border border-green-200 text-green-700 rounded-xl p-6 text-center">
            🎉 No mistakes – perfect score!
          </div>
        )}

        <div className="space-y-4">
          {shown.map((r) => {
            const number = result.review.indexOf(r) + 1;
            return (
              <div
                key={r.id}
                className={`bg-white rounded-xl shadow p-5 border-l-4 ${r.is_correct ? 'border-green-500' : 'border-red-500'}`}
              >
                <p className="font-medium text-gray-900 mb-3">
                  <span className="text-gray-400 mr-2">Q{number}.</span>
                  {r.question}
                </p>
                <ul className="space-y-2">
                  {r.options.map((opt, i) => {
                    const isCorrect = opt === r.correct_answer;
                    const isYours = opt === r.your_answer;
                    let style = 'border-gray-200 text-gray-700';
                    let tag = null;
                    if (isCorrect) {
                      style = 'border-green-400 bg-green-50 text-green-800';
                      tag = isYours ? 'Your answer ✔' : 'Correct answer';
                    } else if (isYours) {
                      style = 'border-red-400 bg-red-50 text-red-800';
                      tag = 'Your answer ✘';
                    }
                    return (
                      <li key={i} className={`flex items-center justify-between border rounded-lg px-3 py-2 text-sm ${style}`}>
                        <span><b className="mr-2">{LETTERS[i]}.</b>{opt}</span>
                        {tag && <span className="text-xs font-semibold ml-3 whitespace-nowrap">{tag}</span>}
                      </li>
                    );
                  })}
                </ul>
                {!r.your_answer && <p className="text-xs text-amber-600 mt-2">You skipped this question.</p>}
              </div>
            );
          })}
        </div>
      </Shell>
    );
  }

  /* ---------- Taking the quiz ---------- */
  const total = quiz.questions.length;
  const question = quiz.questions[current];
  const answered = Object.keys(answers).length;
  const isLast = current === total - 1;

  return (
    <Shell>
      <div className="flex items-baseline justify-between mb-2">
        <h1 className="text-2xl font-bold text-gray-800">{quiz.title} Quiz</h1>
        <span className="text-sm text-gray-500">{answered}/{total} answered</span>
      </div>
      <div className="h-2 bg-gray-200 rounded-full overflow-hidden mb-4">
        <div
          className="h-full bg-indigo-600 transition-all duration-300"
          style={{ width: `${(answered / total) * 100}%` }}
        />
      </div>

      {/* question navigator */}
      <div className="flex flex-wrap gap-2 mb-6">
        {quiz.questions.map((q, i) => (
          <button
            key={q.id}
            onClick={() => setCurrent(i)}
            className={`w-9 h-9 rounded-lg text-sm font-medium transition-colors ${
              i === current
                ? 'bg-indigo-600 text-white'
                : answers[q.id] !== undefined
                ? 'bg-indigo-100 text-indigo-700'
                : 'bg-white text-gray-500 border border-gray-200'
            }`}
          >
            {i + 1}
          </button>
        ))}
      </div>

      <div className="bg-white rounded-2xl shadow-md p-6 md:p-8">
        <p className="text-sm text-indigo-600 font-semibold mb-1">Question {current + 1} of {total}</p>
        <p className="text-xl text-gray-900 mb-6">{question.question}</p>
        <div className="space-y-3">
          {question.options.map((option, i) => {
            const selected = answers[question.id] === option;
            return (
              <button
                key={i}
                onClick={() => setAnswers((prev) => ({ ...prev, [question.id]: option }))}
                className={`w-full text-left flex items-center gap-3 px-4 py-3 rounded-xl border-2 transition-all ${
                  selected
                    ? 'border-indigo-600 bg-indigo-50 text-indigo-900'
                    : 'border-gray-200 hover:border-indigo-300 hover:bg-gray-50'
                }`}
              >
                <span className={`w-7 h-7 flex items-center justify-center rounded-full text-sm font-bold ${
                  selected ? 'bg-indigo-600 text-white' : 'bg-gray-100 text-gray-600'
                }`}>
                  {LETTERS[i]}
                </span>
                <span>{option}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex justify-between items-center mt-6">
        <button
          onClick={() => setCurrent((c) => Math.max(0, c - 1))}
          disabled={current === 0}
          className="px-5 py-2 rounded-lg bg-white border border-gray-300 text-gray-700 disabled:opacity-40 hover:bg-gray-50"
        >
          ← Previous
        </button>
        {isLast ? (
          <button
            onClick={() => {
              if (answered < total && !window.confirm(`You answered ${answered} of ${total}. Submit anyway? Unanswered questions count as wrong.`)) return;
              handleSubmit();
            }}
            disabled={submitting || answered === 0}
            className="px-6 py-2 rounded-lg bg-green-600 text-white font-medium hover:bg-green-700 disabled:opacity-50"
          >
            {submitting ? 'Submitting...' : 'Submit Quiz'}
          </button>
        ) : (
          <button
            onClick={() => setCurrent((c) => Math.min(total - 1, c + 1))}
            className="px-6 py-2 rounded-lg bg-indigo-600 text-white font-medium hover:bg-indigo-700"
          >
            Next →
          </button>
        )}
      </div>
    </Shell>
  );
}

export default Quiz;

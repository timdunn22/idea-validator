import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ideas, questions, responses } from '../api/client';
import Layout from '../components/Layout';

export default function ValidationWizard() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [idea, setIdea] = useState(null);
  const [questionList, setQuestionList] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    loadData();
  }, [id]);

  const loadData = async () => {
    try {
      const [ideaRes, questionsRes] = await Promise.all([
        ideas.get(id),
        questions.list(),
      ]);

      setIdea(ideaRes.data);

      // Filter out already answered questions
      const answeredIds = new Set(ideaRes.data.responses?.map(r => r.question_id) || []);
      const unanswered = questionsRes.data.filter(q => !answeredIds.has(q.id));
      setQuestionList(unanswered);
    } catch (err) {
      setError('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const currentQuestion = questionList[currentIndex];

  const handleAnswer = (score) => {
    setAnswers({
      ...answers,
      [currentQuestion.id]: {
        question_id: currentQuestion.id,
        score,
        notes: answers[currentQuestion.id]?.notes || '',
      },
    });
  };

  const handleNotes = (notes) => {
    setAnswers({
      ...answers,
      [currentQuestion.id]: {
        ...answers[currentQuestion.id],
        notes,
      },
    });
  };

  const handleNext = () => {
    if (currentIndex < questionList.length - 1) {
      setCurrentIndex(currentIndex + 1);
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
    }
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    setError('');

    try {
      const answersArray = Object.values(answers);
      await responses.bulkCreate(id, answersArray);
      navigate(`/ideas/${id}`);
    } catch (err) {
      setError('Failed to submit responses');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <Layout>
        <div className="flex justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
        </div>
      </Layout>
    );
  }

  if (error && !currentQuestion) {
    return (
      <Layout>
        <div className="bg-red-50 text-red-500 p-4 rounded">{error}</div>
      </Layout>
    );
  }

  if (questionList.length === 0) {
    return (
      <Layout>
        <div className="text-center py-12 bg-white rounded-lg shadow">
          <p className="text-gray-500 mb-4">All questions have been answered!</p>
          <button
            onClick={() => navigate(`/ideas/${id}`)}
            className="text-indigo-600 hover:text-indigo-500"
          >
            View Results
          </button>
        </div>
      </Layout>
    );
  }

  const progress = ((currentIndex + 1) / questionList.length) * 100;
  const currentAnswer = answers[currentQuestion?.id];

  return (
    <Layout>
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="bg-white p-6 rounded-lg shadow">
          <div className="mb-6">
            <div className="flex justify-between text-sm text-gray-500 mb-2">
              <span>Question {currentIndex + 1} of {questionList.length}</span>
              <span className="capitalize">{currentQuestion.category}</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className="bg-indigo-600 h-2 rounded-full transition-all"
                style={{ width: `${progress}%` }}
              ></div>
            </div>
          </div>

          <h2 className="text-xl font-medium text-gray-900 mb-6">
            {currentQuestion.text}
          </h2>

          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Rate from 1 (Poor) to 5 (Excellent)
            </label>
            <div className="flex gap-2">
              {[1, 2, 3, 4, 5].map((score) => (
                <button
                  key={score}
                  onClick={() => handleAnswer(score)}
                  className={`flex-1 py-3 px-4 text-lg font-medium rounded-md transition-colors ${
                    currentAnswer?.score === score
                      ? 'bg-indigo-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {score}
                </button>
              ))}
            </div>
            <div className="flex justify-between text-xs text-gray-500 mt-1">
              <span>Poor</span>
              <span>Excellent</span>
            </div>
          </div>

          <div className="mb-6">
            <label htmlFor="notes" className="block text-sm font-medium text-gray-700 mb-2">
              Notes (optional)
            </label>
            <textarea
              id="notes"
              rows={3}
              value={currentAnswer?.notes || ''}
              onChange={(e) => handleNotes(e.target.value)}
              placeholder="Add any additional thoughts..."
              className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
            />
          </div>

          {error && (
            <div className="bg-red-50 text-red-500 p-3 rounded mb-4">{error}</div>
          )}

          <div className="flex gap-4">
            <button
              onClick={handlePrev}
              disabled={currentIndex === 0}
              className="py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50"
            >
              Previous
            </button>

            {currentIndex === questionList.length - 1 ? (
              <button
                onClick={handleSubmit}
                disabled={Object.keys(answers).length !== questionList.length || submitting}
                className="flex-1 py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-green-600 hover:bg-green-700 disabled:opacity-50"
              >
                {submitting ? 'Submitting...' : 'Complete Validation'}
              </button>
            ) : (
              <button
                onClick={handleNext}
                disabled={!currentAnswer?.score}
                className="flex-1 py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50"
              >
                Next
              </button>
            )}
          </div>
        </div>

        <div className="text-center">
          <button
            onClick={() => navigate(`/ideas/${id}`)}
            className="text-gray-500 hover:text-gray-700 text-sm"
          >
            Save & Exit (continue later)
          </button>
        </div>
      </div>
    </Layout>
  );
}

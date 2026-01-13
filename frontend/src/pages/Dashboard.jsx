import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ideas } from '../api/client';
import Layout from '../components/Layout';

export default function Dashboard() {
  const [ideaList, setIdeaList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadIdeas();
  }, []);

  const loadIdeas = async () => {
    try {
      const res = await ideas.list();
      setIdeaList(res.data);
    } catch (err) {
      setError('Failed to load ideas');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this idea?')) return;

    try {
      await ideas.delete(id);
      setIdeaList(ideaList.filter((i) => i.id !== id));
    } catch (err) {
      setError('Failed to delete idea');
    }
  };

  const getScoreColor = (score) => {
    if (score >= 70) return 'text-green-600';
    if (score >= 40) return 'text-yellow-600';
    return 'text-red-600';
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

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-2xl font-bold text-gray-900">Your Ideas</h1>
          <Link
            to="/ideas/new"
            className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700"
          >
            + New Idea
          </Link>
        </div>

        {error && (
          <div className="bg-red-50 text-red-500 p-3 rounded">{error}</div>
        )}

        {ideaList.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-lg shadow">
            <p className="text-gray-500">No ideas yet. Create your first one!</p>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {ideaList.map((idea) => (
              <div key={idea.id} className="bg-white rounded-lg shadow p-6">
                <div className="flex justify-between items-start">
                  <h3 className="text-lg font-medium text-gray-900">{idea.title}</h3>
                  <span className={`text-2xl font-bold ${getScoreColor(idea.total_score)}`}>
                    {idea.total_score}
                  </span>
                </div>
                <p className="mt-2 text-sm text-gray-500 line-clamp-2">{idea.description}</p>
                <div className="mt-4 flex gap-2 text-xs">
                  {idea.complete ? (
                    <span className="bg-green-100 text-green-800 px-2 py-1 rounded">Complete</span>
                  ) : (
                    <span className="bg-yellow-100 text-yellow-800 px-2 py-1 rounded">In Progress</span>
                  )}
                </div>
                <div className="mt-4 flex gap-2">
                  <Link
                    to={`/ideas/${idea.id}`}
                    className="text-indigo-600 hover:text-indigo-500 text-sm"
                  >
                    View Details
                  </Link>
                  {!idea.complete && (
                    <Link
                      to={`/ideas/${idea.id}/validate`}
                      className="text-green-600 hover:text-green-500 text-sm"
                    >
                      Continue Validation
                    </Link>
                  )}
                  <button
                    onClick={() => handleDelete(idea.id)}
                    className="text-red-600 hover:text-red-500 text-sm"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}

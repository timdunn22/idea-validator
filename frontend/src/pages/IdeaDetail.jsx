import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, ResponsiveContainer } from 'recharts';
import { ideas } from '../api/client';
import Layout from '../components/Layout';

export default function IdeaDetail() {
  const { id } = useParams();
  const [idea, setIdea] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadIdea();
  }, [id]);

  const loadIdea = async () => {
    try {
      const res = await ideas.get(id);
      setIdea(res.data);
    } catch (err) {
      setError('Failed to load idea');
    } finally {
      setLoading(false);
    }
  };

  const downloadPdf = async () => {
    try {
      const res = await ideas.getPdf(id);
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `${idea.title}-validation.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      setError('Failed to download PDF');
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

  if (error || !idea) {
    return (
      <Layout>
        <div className="bg-red-50 text-red-500 p-4 rounded">{error || 'Idea not found'}</div>
      </Layout>
    );
  }

  const chartData = Object.entries(idea.category_scores).map(([category, score]) => ({
    category: category.charAt(0).toUpperCase() + category.slice(1),
    score,
    fullMark: 100,
  }));

  const groupedResponses = idea.responses?.reduce((acc, r) => {
    const cat = r.question_category;
    if (!acc[cat]) acc[cat] = [];
    acc[cat].push(r);
    return acc;
  }, {});

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex justify-between items-start">
          <div>
            <Link to="/" className="text-indigo-600 hover:text-indigo-500 text-sm">
              &larr; Back to Dashboard
            </Link>
            <h1 className="text-2xl font-bold text-gray-900 mt-2">{idea.title}</h1>
            <p className="text-gray-500 mt-1">{idea.description}</p>
          </div>
          <div className="text-right">
            <div className={`text-4xl font-bold ${getScoreColor(idea.total_score)}`}>
              {idea.total_score}
            </div>
            <div className="text-sm text-gray-500">Overall Score</div>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <div className="bg-white p-6 rounded-lg shadow">
            <h2 className="text-lg font-medium text-gray-900 mb-4">Category Scores</h2>
            <ResponsiveContainer width="100%" height={300}>
              <RadarChart data={chartData}>
                <PolarGrid />
                <PolarAngleAxis dataKey="category" />
                <PolarRadiusAxis angle={30} domain={[0, 100]} />
                <Radar
                  name="Score"
                  dataKey="score"
                  stroke="#4f46e5"
                  fill="#4f46e5"
                  fillOpacity={0.5}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>

          <div className="bg-white p-6 rounded-lg shadow">
            <h2 className="text-lg font-medium text-gray-900 mb-4">Score Breakdown</h2>
            <div className="space-y-4">
              {Object.entries(idea.category_scores).map(([category, score]) => (
                <div key={category}>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="capitalize">{category}</span>
                    <span className={getScoreColor(score)}>{score}/100</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className={`h-2 rounded-full ${score >= 70 ? 'bg-green-500' : score >= 40 ? 'bg-yellow-500' : 'bg-red-500'}`}
                      style={{ width: `${score}%` }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-6 flex gap-2">
              {!idea.complete && (
                <Link
                  to={`/ideas/${id}/validate`}
                  className="flex-1 text-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-green-600 hover:bg-green-700"
                >
                  Continue Validation
                </Link>
              )}
              <button
                onClick={downloadPdf}
                className="flex-1 py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
              >
                Download PDF
              </button>
            </div>
          </div>
        </div>

        {groupedResponses && Object.keys(groupedResponses).length > 0 && (
          <div className="bg-white p-6 rounded-lg shadow">
            <h2 className="text-lg font-medium text-gray-900 mb-4">Detailed Responses</h2>
            {Object.entries(groupedResponses).map(([category, responses]) => (
              <div key={category} className="mb-6 last:mb-0">
                <h3 className="text-md font-medium text-gray-700 capitalize mb-2">{category}</h3>
                <div className="space-y-3">
                  {responses.map((r) => (
                    <div key={r.id} className="border-l-4 border-indigo-200 pl-4">
                      <p className="text-sm text-gray-600">{r.question_text}</p>
                      <div className="flex items-center gap-4 mt-1">
                        <span className="text-sm font-medium">Score: {r.score}/5</span>
                        {r.notes && <span className="text-sm text-gray-500">{r.notes}</span>}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}

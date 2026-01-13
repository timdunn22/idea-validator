require 'rails_helper'

RSpec.describe "Responses", type: :request do
  let(:user) { create(:user) }
  let(:headers) { auth_headers(user) }
  let(:idea) { create(:idea, user: user) }
  let!(:question) { create(:question, :market) }

  describe "POST /ideas/:idea_id/responses" do
    it "creates a response" do
      post "/ideas/#{idea.id}/responses", params: {
        question_id: question.id,
        score: 4,
        notes: 'Good answer'
      }, headers: headers

      expect(response).to have_http_status(:created)
      json = JSON.parse(response.body)
      expect(json['score']).to eq(4)
    end

    it "prevents duplicate responses for same question" do
      create(:response, idea: idea, question: question)

      post "/ideas/#{idea.id}/responses", params: {
        question_id: question.id,
        score: 3
      }, headers: headers

      expect(response).to have_http_status(:unprocessable_content)
    end
  end

  describe "POST /ideas/:idea_id/responses/bulk" do
    let!(:questions) { create_list(:question, 3) }

    it "creates multiple responses" do
      post "/ideas/#{idea.id}/responses/bulk", params: {
        responses: questions.map { |q| { question_id: q.id, score: 4 } }
      }, headers: headers

      expect(response).to have_http_status(:created)
      json = JSON.parse(response.body)
      expect(json['responses'].length).to eq(3)
    end
  end
end

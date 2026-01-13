require 'rails_helper'

RSpec.describe "Ideas", type: :request do
  let(:user) { create(:user) }
  let(:headers) { auth_headers(user) }

  describe "GET /ideas" do
    it "returns user's ideas" do
      create_list(:idea, 3, user: user)
      create(:idea) # another user's idea

      get '/ideas', headers: headers

      expect(response).to have_http_status(:ok)
      json = JSON.parse(response.body)
      expect(json.length).to eq(3)
    end
  end

  describe "POST /ideas" do
    it "creates a new idea" do
      post '/ideas', params: { title: 'My Idea', description: 'Great description' }, headers: headers

      expect(response).to have_http_status(:created)
      json = JSON.parse(response.body)
      expect(json['title']).to eq('My Idea')
    end

    it "returns error for invalid idea" do
      post '/ideas', params: { title: '' }, headers: headers

      expect(response).to have_http_status(:unprocessable_content)
    end
  end

  describe "GET /ideas/:id" do
    let(:idea) { create(:idea, user: user) }

    it "returns the idea with responses" do
      question = create(:question)
      create(:response, idea: idea, question: question, score: 4)

      get "/ideas/#{idea.id}", headers: headers

      expect(response).to have_http_status(:ok)
      json = JSON.parse(response.body)
      expect(json['title']).to eq(idea.title)
      expect(json['responses']).to be_present
    end

    it "returns 404 for other user's idea" do
      other_idea = create(:idea)

      get "/ideas/#{other_idea.id}", headers: headers

      expect(response).to have_http_status(:not_found)
    end
  end

  describe "PUT /ideas/:id" do
    let(:idea) { create(:idea, user: user) }

    it "updates the idea" do
      put "/ideas/#{idea.id}", params: { title: 'Updated Title' }, headers: headers

      expect(response).to have_http_status(:ok)
      json = JSON.parse(response.body)
      expect(json['title']).to eq('Updated Title')
    end
  end

  describe "DELETE /ideas/:id" do
    let!(:idea) { create(:idea, user: user) }

    it "deletes the idea" do
      expect {
        delete "/ideas/#{idea.id}", headers: headers
      }.to change(Idea, :count).by(-1)

      expect(response).to have_http_status(:no_content)
    end
  end

  describe "GET /ideas/:id/pdf" do
    let(:idea) { create(:idea, user: user) }

    before do
      question = create(:question, :market)
      create(:response, idea: idea, question: question, score: 4)
    end

    it "returns a PDF document" do
      get "/ideas/#{idea.id}/pdf", headers: headers

      expect(response).to have_http_status(:ok)
      expect(response.content_type).to include('application/pdf')
    end
  end
end

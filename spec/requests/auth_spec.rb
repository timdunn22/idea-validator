require 'rails_helper'

RSpec.describe "Auth", type: :request do
  describe "POST /auth/register" do
    it "creates a new user and returns token" do
      post '/auth/register', params: {
        email: 'test@example.com',
        password: 'password123',
        password_confirmation: 'password123'
      }

      expect(response).to have_http_status(:created)
      json = JSON.parse(response.body)
      expect(json['token']).to be_present
      expect(json['user']['email']).to eq('test@example.com')
    end

    it "returns error for invalid registration" do
      post '/auth/register', params: {
        email: 'invalid',
        password: '123',
        password_confirmation: '123'
      }

      expect(response).to have_http_status(:unprocessable_content)
    end
  end

  describe "POST /auth/login" do
    let!(:user) { create(:user, email: 'test@example.com', password: 'password123') }

    it "returns token for valid credentials" do
      post '/auth/login', params: { email: 'test@example.com', password: 'password123' }

      expect(response).to have_http_status(:ok)
      json = JSON.parse(response.body)
      expect(json['token']).to be_present
    end

    it "returns error for invalid credentials" do
      post '/auth/login', params: { email: 'test@example.com', password: 'wrong' }

      expect(response).to have_http_status(:unauthorized)
    end
  end

  describe "GET /auth/me" do
    let(:user) { create(:user) }

    it "returns current user with valid token" do
      get '/auth/me', headers: auth_headers(user)

      expect(response).to have_http_status(:ok)
      json = JSON.parse(response.body)
      expect(json['user']['email']).to eq(user.email)
    end

    it "returns unauthorized without token" do
      get '/auth/me'

      expect(response).to have_http_status(:unauthorized)
    end
  end
end

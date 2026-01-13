Rails.application.routes.draw do
  # Health check
  get "up" => "rails/health#show", as: :rails_health_check

  # Auth routes
  post '/auth/register', to: 'auth#register'
  post '/auth/login', to: 'auth#login'
  get '/auth/me', to: 'auth#me'

  # Questions
  resources :questions, only: [:index]

  # Ideas with nested responses
  resources :ideas do
    get 'pdf', on: :member
    resources :responses, only: [:create] do
      post 'bulk', on: :collection, to: 'responses#bulk_create'
    end
  end
end

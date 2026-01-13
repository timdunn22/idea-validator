FactoryBot.define do
  factory :idea do
    sequence(:title) { |n| "Idea #{n}" }
    description { "A great business idea that solves a real problem" }
    association :user
  end
end

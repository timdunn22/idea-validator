FactoryBot.define do
  factory :response do
    score { rand(1..5) }
    notes { "Some notes about this response" }
    association :idea
    association :question
  end
end

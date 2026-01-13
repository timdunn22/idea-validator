FactoryBot.define do
  factory :question do
    sequence(:text) { |n| "Question #{n}: How does this work?" }
    category { %w[market problem solution business].sample }
    weight { rand(1..3) }

    trait :market do
      category { "market" }
    end

    trait :problem do
      category { "problem" }
    end

    trait :solution do
      category { "solution" }
    end

    trait :business do
      category { "business" }
    end
  end
end

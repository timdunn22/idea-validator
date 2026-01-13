class Idea < ApplicationRecord
  belongs_to :user
  has_many :responses, dependent: :destroy

  validates :title, presence: true
  validates :description, presence: true

  def total_score
    return 0 if responses.empty?

    weighted_sum = responses.joins(:question).sum('responses.score * questions.weight')
    total_weight = responses.joins(:question).sum('questions.weight')

    return 0 if total_weight.zero?
    (weighted_sum.to_f / total_weight * 20).round # Scale to 0-100
  end

  def category_scores
    Question.pluck(:category).uniq.each_with_object({}) do |category, scores|
      category_responses = responses.joins(:question).where(questions: { category: category })
      if category_responses.any?
        weighted_sum = category_responses.sum('responses.score * questions.weight')
        total_weight = category_responses.joins(:question).sum('questions.weight')
        scores[category] = total_weight.zero? ? 0 : (weighted_sum.to_f / total_weight * 20).round
      else
        scores[category] = 0
      end
    end
  end

  def complete?
    responses.count == Question.count
  end
end

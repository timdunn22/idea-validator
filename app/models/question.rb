class Question < ApplicationRecord
  has_many :responses, dependent: :destroy

  validates :text, presence: true
  validates :category, presence: true, inclusion: { in: %w[market problem solution business] }
  validates :weight, presence: true, numericality: { only_integer: true, greater_than: 0 }

  scope :by_category, ->(category) { where(category: category) }
end

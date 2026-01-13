class Response < ApplicationRecord
  belongs_to :idea
  belongs_to :question

  validates :score, presence: true, numericality: { only_integer: true, in: 1..5 }
  validates :question_id, uniqueness: { scope: :idea_id, message: "has already been answered for this idea" }
end

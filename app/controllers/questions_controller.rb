class QuestionsController < ApplicationController
  def index
    questions = Question.order(:category, :id)
    render json: questions.map { |q| question_response(q) }
  end

  private

  def question_response(question)
    {
      id: question.id,
      text: question.text,
      category: question.category,
      weight: question.weight
    }
  end
end

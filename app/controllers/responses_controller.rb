class ResponsesController < ApplicationController
  before_action :set_idea

  def create
    response = @idea.responses.new(response_params)

    if response.save
      render json: response_data(response), status: :created
    else
      render json: { errors: response.errors.full_messages }, status: :unprocessable_entity
    end
  end

  def bulk_create
    responses_data = params[:responses] || []
    created_responses = []
    errors = []

    responses_data.each do |response_params|
      response = @idea.responses.new(
        question_id: response_params[:question_id],
        score: response_params[:score],
        notes: response_params[:notes]
      )

      if response.save
        created_responses << response_data(response)
      else
        errors << { question_id: response_params[:question_id], errors: response.errors.full_messages }
      end
    end

    if errors.empty?
      render json: { responses: created_responses, idea: idea_summary(@idea.reload) }, status: :created
    else
      render json: { responses: created_responses, errors: errors }, status: :unprocessable_entity
    end
  end

  private

  def set_idea
    @idea = current_user.ideas.find(params[:idea_id])
  rescue ActiveRecord::RecordNotFound
    render json: { error: 'Idea not found' }, status: :not_found
  end

  def response_params
    params.permit(:question_id, :score, :notes)
  end

  def response_data(response)
    {
      id: response.id,
      question_id: response.question_id,
      score: response.score,
      notes: response.notes
    }
  end

  def idea_summary(idea)
    {
      id: idea.id,
      total_score: idea.total_score,
      category_scores: idea.category_scores,
      complete: idea.complete?
    }
  end
end

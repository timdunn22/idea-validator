class IdeasController < ApplicationController
  before_action :set_idea, only: [:show, :update, :destroy, :pdf]

  def index
    ideas = current_user.ideas.order(created_at: :desc)
    render json: ideas.map { |idea| idea_response(idea) }
  end

  def show
    render json: idea_response(@idea, include_responses: true)
  end

  def create
    idea = current_user.ideas.new(idea_params)

    if idea.save
      render json: idea_response(idea), status: :created
    else
      render json: { errors: idea.errors.full_messages }, status: :unprocessable_entity
    end
  end

  def update
    if @idea.update(idea_params)
      render json: idea_response(@idea)
    else
      render json: { errors: @idea.errors.full_messages }, status: :unprocessable_entity
    end
  end

  def destroy
    @idea.destroy
    head :no_content
  end

  def pdf
    pdf = generate_pdf(@idea)
    send_data pdf.render,
              filename: "#{@idea.title.parameterize}-validation.pdf",
              type: 'application/pdf',
              disposition: 'attachment'
  end

  private

  def set_idea
    @idea = current_user.ideas.find(params[:id])
  rescue ActiveRecord::RecordNotFound
    render json: { error: 'Idea not found' }, status: :not_found
  end

  def idea_params
    params.permit(:title, :description)
  end

  def idea_response(idea, include_responses: false)
    response = {
      id: idea.id,
      title: idea.title,
      description: idea.description,
      total_score: idea.total_score,
      category_scores: idea.category_scores,
      complete: idea.complete?,
      created_at: idea.created_at,
      updated_at: idea.updated_at
    }

    if include_responses
      response[:responses] = idea.responses.includes(:question).map do |r|
        {
          id: r.id,
          question_id: r.question_id,
          question_text: r.question.text,
          question_category: r.question.category,
          score: r.score,
          notes: r.notes
        }
      end
    end

    response
  end

  def generate_pdf(idea)
    Prawn::Document.new do |pdf|
      pdf.text "Idea Validation Report", size: 24, style: :bold
      pdf.move_down 10
      pdf.text idea.title, size: 18
      pdf.move_down 5
      pdf.text idea.description, size: 12, color: "666666"
      pdf.move_down 20

      pdf.text "Overall Score: #{idea.total_score}/100", size: 16, style: :bold
      pdf.move_down 15

      pdf.text "Category Scores", size: 14, style: :bold
      pdf.move_down 5
      idea.category_scores.each do |category, score|
        pdf.text "#{category.capitalize}: #{score}/100"
      end
      pdf.move_down 20

      pdf.text "Detailed Responses", size: 14, style: :bold
      pdf.move_down 10

      idea.responses.includes(:question).group_by { |r| r.question.category }.each do |category, responses|
        pdf.text category.capitalize, size: 12, style: :bold
        pdf.move_down 5
        responses.each do |response|
          pdf.text "Q: #{response.question.text}"
          pdf.text "Score: #{response.score}/5"
          pdf.text "Notes: #{response.notes}" if response.notes.present?
          pdf.move_down 5
        end
        pdf.move_down 10
      end

      pdf.move_down 20
      pdf.text "Generated on #{Time.current.strftime('%B %d, %Y')}", size: 10, color: "999999"
    end
  end
end

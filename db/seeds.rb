# Seed validation questions across four categories

questions = [
  # Market category
  { text: "How large is the total addressable market (TAM) for this idea?", category: "market", weight: 3 },
  { text: "Is the market growing, stable, or shrinking?", category: "market", weight: 2 },
  { text: "How good is the timing for this idea entering the market?", category: "market", weight: 2 },

  # Problem category
  { text: "How severe is the problem you're solving?", category: "problem", weight: 3 },
  { text: "How frequently do people experience this problem?", category: "problem", weight: 2 },
  { text: "How do current alternatives fail to solve this problem?", category: "problem", weight: 2 },

  # Solution category
  { text: "How technically feasible is your solution?", category: "solution", weight: 3 },
  { text: "How differentiated is your solution from competitors?", category: "solution", weight: 2 },
  { text: "How defensible is your solution (IP, network effects, etc.)?", category: "solution", weight: 2 },

  # Business category
  { text: "How clear and scalable is the revenue model?", category: "business", weight: 3 }
]

questions.each do |q|
  Question.find_or_create_by!(text: q[:text]) do |question|
    question.category = q[:category]
    question.weight = q[:weight]
  end
end

puts "Seeded #{Question.count} questions"

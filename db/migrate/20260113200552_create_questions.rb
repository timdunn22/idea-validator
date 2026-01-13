class CreateQuestions < ActiveRecord::Migration[8.1]
  def change
    create_table :questions do |t|
      t.text :text
      t.string :category
      t.integer :weight

      t.timestamps
    end
  end
end

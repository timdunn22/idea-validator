class CreateResponses < ActiveRecord::Migration[8.1]
  def change
    create_table :responses do |t|
      t.references :idea, null: false, foreign_key: true
      t.references :question, null: false, foreign_key: true
      t.integer :score
      t.text :notes

      t.timestamps
    end
  end
end

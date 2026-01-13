# This file is auto-generated from the current state of the database. Instead
# of editing this file, please use the migrations feature of Active Record to
# incrementally modify your database, and then regenerate this schema definition.
#
# This file is the source Rails uses to define your schema when running `bin/rails
# db:schema:load`. When creating a new database, `bin/rails db:schema:load` tends to
# be faster and is potentially less error prone than running all of your
# migrations from scratch. Old migrations may fail to apply correctly if those
# migrations use external dependencies or application code.
#
# It's strongly recommended that you check this file into your version control system.

ActiveRecord::Schema[8.1].define(version: 2026_01_13_200651) do
  create_table "ideas", force: :cascade do |t|
    t.datetime "created_at", null: false
    t.text "description"
    t.string "title"
    t.datetime "updated_at", null: false
    t.integer "user_id", null: false
    t.index ["user_id"], name: "index_ideas_on_user_id"
  end

  create_table "questions", force: :cascade do |t|
    t.string "category"
    t.datetime "created_at", null: false
    t.text "text"
    t.datetime "updated_at", null: false
    t.integer "weight"
  end

  create_table "responses", force: :cascade do |t|
    t.datetime "created_at", null: false
    t.integer "idea_id", null: false
    t.text "notes"
    t.integer "question_id", null: false
    t.integer "score"
    t.datetime "updated_at", null: false
    t.index ["idea_id"], name: "index_responses_on_idea_id"
    t.index ["question_id"], name: "index_responses_on_question_id"
  end

  create_table "users", force: :cascade do |t|
    t.datetime "created_at", null: false
    t.string "email"
    t.string "password_digest"
    t.datetime "updated_at", null: false
  end

  add_foreign_key "ideas", "users"
  add_foreign_key "responses", "ideas"
  add_foreign_key "responses", "questions"
end

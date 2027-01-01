FactoryBot.define do
  factory :email_campaign do
    name { "New Year" }
    subject { "Happy new year, {{name}}" }
    blocks { [ { "type" => "text", "text" => "Hi {{name}}" } ] }
    created_by_admin { association :admin }

    trait :due do
      status { "scheduled" }
      scheduled_at { 1.minute.ago }
    end
  end
end

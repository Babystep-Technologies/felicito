# typed: true
# frozen_string_literal: true

module Types
  class PollTimeAnswerInputType < Types::BaseInputObject
    argument :option_id, ID, required: true
    argument :response, Types::PollTimeResponseEnum, required: true
  end
end

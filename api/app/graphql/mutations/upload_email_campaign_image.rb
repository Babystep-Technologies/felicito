# typed: true

module Mutations
  # Stores a picture or GIF for a campaign and returns the permanent public URL
  # the email links to.
  class UploadEmailCampaignImage < BaseMutation
    CONTENT_TYPES = %w[image/png image/jpeg image/gif].freeze
    MAX_BYTES = 5.megabytes

    argument :id, ID, required: true
    argument :file, ApolloUploadServer::Upload, required: true

    field :url, String, null: true
    field :errors, [ String ], null: false

    def resolve(id:, file:)
      raise GraphQL::ExecutionError, NOT_AUTHORIZED_ERROR unless context[:current_admin]

      campaign = ::EmailCampaign.find_by(id: id)
      return failure("Campaign not found") unless campaign
      return failure("The image must be 5 MB or smaller") if file.size > MAX_BYTES

      # Sniffed from the bytes, not taken from what the browser claims.
      content_type = Marcel::MimeType.for(file.to_io)
      return failure("Use a PNG, JPEG, or GIF") unless CONTENT_TYPES.include?(content_type)

      file.to_io.rewind
      blob = ActiveStorage::Blob.create_and_upload!(io: file.to_io, filename: file.original_filename, content_type: content_type)
      campaign.images.attach(blob)

      { url: Rails.application.routes.url_helpers.rails_storage_proxy_url(blob), errors: [] }
    end

    private

    def failure(message)
      { url: nil, errors: [ message ] }
    end
  end
end

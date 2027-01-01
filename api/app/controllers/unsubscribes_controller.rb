# typed: true

# The unsubscribe link in campaign email. The signed token is the whole
# authorization, so it works signed out. Opening the link only shows a button:
# mail scanners follow links, and must not unsubscribe anybody. Mail apps'
# one-click unsubscribe POSTs straight to #create.
class UnsubscribesController < ApplicationController
  skip_before_action :verify_authenticity_token
  before_action :find_user

  def show
    render :show, layout: false
  end

  def create
    @user.update!(marketing_unsubscribed_at: @user.marketing_unsubscribed_at || Time.current)
    render :show, layout: false
  end

  def destroy
    @user.update!(marketing_unsubscribed_at: nil)
    render :show, layout: false
  end

  private

  def find_user
    @user = User.find_signed(params[:token], purpose: :marketing_unsubscribe)
    render plain: "This link is not valid.", status: :not_found unless @user
  end
end

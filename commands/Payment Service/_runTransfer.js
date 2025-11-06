/*CMD
  command: /runTransfer
  help: 
  need_reply: false
  auto_retry_time: 
  folder: Payment Service

  <<ANSWER

  ANSWER

  <<KEYBOARD

  KEYBOARD
  aliases: 
  group: 
CMD*/

// Command: /runTransfer

// Skip if params missing
if (!params) return

// Split first word as action type (accept or cancel)
let arr = params.split(" ")
let action = arr[0]
let data = arr.slice(1).join(" ")

// Handle cancel button press
if (action === "cancel") {
  // Notify user and delete message
  Api.answerCallbackQuery({
    callback_query_id: request.id,
    text: "❌ Transfer canceled.",
    show_alert: false
  })
  Api.deleteMessage({ message_id: request.message.message_id })
  return
}

// Handle accept button press
if (action === "accept") {
  // Parse request details from params
  let req = parseRequestParams()
  // Append message id and callback id for webhook tracking
  params = data + "-" + request.message.message_id + "-" + request.id

  // Validate balance or transfer condition
  if (!havePointOnRequest(req)) return

  // Notify user of acceptance
  Api.answerCallbackQuery({
    callback_query_id: request.id,
    text: "✅ Transfer started...",
    show_alert: false
  })

  // Send webhook notification
  HTTP.post({
    url: req.webhook_url,
    success: "/afterNotify " + params,
    error: "/afterNotifyError " + params,
    body: req
  })
}

/*
Changes made:
- Combined accept and cancel into one unified command (/runTransfer)
- Used params to detect action type
- Added callback query responses for user feedback
- Deleted message on cancel, triggered webhook on accept
- Simplified logic for faster, single-command handling
*/


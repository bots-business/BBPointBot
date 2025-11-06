/*CMD
  command: @
  help: 
  need_reply: false
  auto_retry_time: 
  folder: 

  <<ANSWER

  ANSWER

  <<KEYBOARD

  KEYBOARD
  aliases: 
  group: 
CMD*/

// Command: @

// Check if current user is the main bot admin
function isAdmin() {
  const admin_id = AdminPanel.getFieldValue({
    panel_name: "AdminInfo",
    field_name: "ADMIN_ID"
  })
  return user && parseInt(admin_id, 10) === user.id
}

// Validate numeric value
function isNumeric(value) {
  return /^-?\d+$/.test(value)
}

// Escape HTML special characters
function escapeHTML(str) {
  if (!str) return ""
  return String(str).replace(
    /[&<>]/g,
    t => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[t])
  )
}

// Format a user's display name
function getUserSimpleName(u) {
  if (!u) return "Unknown"
  if (u.username) return `@${u.username}`
  if (u.first_name) return escapeHTML(u.first_name)
  if (u.last_name) return escapeHTML(u.last_name)
  return "User"
}

// Format current date and time as readable string
function formatTimestamp() {
  const now = new Date()
  const yyyy = now.getFullYear()
  const mm = String(now.getMonth() + 1).padStart(2, "0")
  const dd = String(now.getDate()).padStart(2, "0")
  const hh = String(now.getHours()).padStart(2, "0")
  const min = String(now.getMinutes()).padStart(2, "0")
  return `${yyyy}-${mm}-${dd} ${hh}:${min}`
}

// Send message to info channel for logs or announcements
function broadcastToChannel(text) {
  let channel =
    AdminPanel.getFieldValue({
      panel_name: "Options",
      field_name: "InfoChannel"
    }) || ""

  channel = channel.trim() || "@BBPointBotNew"

  Api.sendMessage({
    chat_id: channel,
    text,
    parse_mode: "HTML"
  })
}

// Build and broadcast operation details (transfer, punishment, etc.)
function broadcastOperation(amount, from_user, to_user, reason, muteInfo) {
  if (!amount || amount === 0) return

  const prefix = amount > 0 ? "+" : ""
  const timestamp = formatTimestamp()

  const fromName = isAdmin() ? "Admin" : getUserSimpleName(from_user)
  const toName = getUserSimpleName(to_user)

  let base = `📅 ${timestamp} | ${fromName} > ${toName}: ${prefix}${amount} 💎`

  if (muteInfo && amount < 0) {
    base += ` (Punishment: ${muteInfo})`
  } else if (muteInfo && amount > 0) {
    base += ` (Unban: ${muteInfo})`
  }

  if (reason && reason.trim() !== "") {
    const cleaned = reason.replace(/^-+\s*/, "")
    base += `\n📝 Reason: ${escapeHTML(cleaned)}`
  }

  broadcastToChannel(base)
}

// Display alert popup for callback query
function showAlert(text) {
  Api.answerCallbackQuery({
    callback_query_id:
      typeof req !== "undefined" && req.request_id ? req.request_id : "",
    text,
    show_alert: true
  })
}

// Parse incoming request parameters for webhook data
function parseRequestParams() {
  if (!params || params === "") return null
  const arr = params.split("-")
  const webhook_id = (arr[0] || "").split("req")[1]
  const webhook_url = Bot.getProperty("extUrl_" + webhook_id)
  return {
    webhook_url,
    amount: parseInt(arr[1], 10),
    transferred_to_tg_id: arr[4],
    message_id: arr[5],
    request_id: arr[6],
    user: {
      id: user.id,
      telegramid: user.telegramid,
      username: user.username,
      language_code: user.language_code,
      created_at: user.created_at
    }
  }
}


/*CMD
  command: transfer
  help: 
  need_reply: false
  auto_retry_time: 
  folder: Transfering

  <<ANSWER

  ANSWER

  <<KEYBOARD

  KEYBOARD
  aliases: 
  group: 
CMD*/

// Command: transfer

// Check chat admin status first
if (!options || !options.result) {
  Api.getChatMember({
    chat_id: request.chat.id,
    user_id: user.telegramid,
    on_result: "transfer",
    bb_options: {
      message: options ? options.message : message,
      reason: options ? options.reason : null,
      reply_to_message: options
        ? options.reply_to_message
        : request.reply_to_message
    }
  })
  return
}

// Define admin role types
const userStatus = options.result.status
const isChatAdmin = userStatus === "administrator" || userStatus === "creator"

// Check if user is bot main admin
function isBotAdmin() {
  const admin_id = AdminPanel.getFieldValue({
    panel_name: "AdminInfo",
    field_name: "ADMIN_ID"
  })
  return user && parseInt(admin_id, 10) === user.id
}

// Escape HTML characters
function escapeHTML(str) {
  if (!str) return ""
  return String(str).replace(
    /[&<>]/g,
    t => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[t])
  )
}

// Return readable username or fallback
function getUserSimpleName(u) {
  if (!u) return "Unknown"
  if (u.username) return "@" + u.username
  if (u.first_name) return escapeHTML(u.first_name)
  return "User"
}

// Get another user's BBPoint resource
let another_tgid
function getAnotherUserRes(from_id) {
  if (!from_id) {
    if (options.reply_to_message) from_id = options.reply_to_message.from.id
    else if (options.bb_options && options.bb_options.reply_to_message)
      from_id = options.bb_options.reply_to_message.from.id
  }
  another_tgid = from_id
  return Libs.ResourcesLib.anotherUserRes("BBPoint", from_id)
}

// Calculate restriction duration
function getPunishTime(value) {
  const now = Math.floor(Date.now() / 1000)
  const durations = { "-1": 8 * 3600, "-3": 24 * 3600, "-5": 7 * 24 * 3600 }
  if (value <= -8) return now + 400 * 24 * 3600
  const level = Object.keys(durations)
    .reverse()
    .find(k => value <= parseInt(k))
  return now + Math.max(level ? durations[level] : 0, 31)
}

// Get restriction type description
function getMuteDescription(value) {
  if (value <= -8) return "Permanent (manual unmute required)"
  if (value <= -5) return "1 week"
  if (value <= -3) return "24 hours"
  if (value <= -1) return "8 hours"
  return null
}

// Apply restriction on user
function punishUser(value) {
  if (value > 0) return
  Api.restrictChatMember({
    chat_id: request.chat.id,
    user_id: another_tgid,
    permissions: {
      can_send_messages: false,
      can_send_media_messages: false,
      can_send_polls: false,
      can_send_other_messages: false,
      can_add_web_page_previews: false,
      can_change_info: false,
      can_invite_users: false,
      can_pin_messages: false
    },
    until_date: getPunishTime(value)
  })
}

// Remove restriction from user
function unrestrictUser(value) {
  if (value < 0) return
  Api.restrictChatMember({
    chat_id: request.chat.id,
    user_id: another_tgid,
    permissions: {
      can_send_messages: true,
      can_send_media_messages: true,
      can_send_polls: true,
      can_send_other_messages: true,
      can_add_web_page_previews: true,
      can_change_info: true,
      can_invite_users: true,
      can_pin_messages: true
    },
    until_date: 0
  })
}

// Show punishment details text
function punishInfoText(value) {
  const punishments = {
    "-1": "<b>8-hour</b> read-only mode",
    "-3": "<b>24-hour</b> read-only mode",
    "-5": "<b>1-week</b> read-only mode",
    "-8": "<b>Permanent</b> restriction"
  }
  const current = Object.keys(punishments)
    .reverse()
    .find(k => value <= parseInt(k))
  return (
    "⚠️ Restrictions – possible punishments:" +
    "\n- <b>8-hour</b> → <code>-1 BBP</code>" +
    "\n- <b>24-hour</b> → <code>-3 BBP</code>" +
    "\n- <b>1-week</b> → <code>-5 BBP</code>" +
    "\n- <b>Permanent</b> → <code>-8 BBP</code>" +
    (current
      ? `\n\n<b>Current:</b> ${punishments[current]}`
      : "\n\n✅ No restrictions.")
  )
}

// Send success message after transfer
function successMessage(res, amount, reason) {
  const to_msg = options.reply_to_message
    ? options.reply_to_message.message_id
    : options.bb_options.reply_to_message.message_id
  const prefix = amount > 0 ? "+" : ""
  const from = isBotAdmin() ? "Admin" : getUserSimpleName(user)
  const transferred_to = (
    options.reply_to_message || options.bb_options.reply_to_message
  ).from

  let msg =
    `${prefix}${amount} 💎 from ${from}.\nYou have: ${res.value()}💎` +
    (reason ? `\n\n<b>Reason:</b> ${escapeHTML(reason)}` : "") +
    `\n\n<blockquote expandable>${punishInfoText(res.value())}</blockquote>`

  if (amount <= -3) msg += "\n\n🗑️ Message deleted due to -3 BBP or more."

  Api.sendMessage({
    text: msg,
    parse_mode: "HTML",
    reply_parameters: { message_id: to_msg }
  })
  if (amount <= -3 && to_msg) Api.deleteMessage({ message_id: to_msg })

  const muteText = getMuteDescription(res.value())
  broadcastOperation(amount, user, transferred_to, reason, muteText)
}

// Validate permission to do transfer
function canDoTransfer(amount) {
  if (isBotAdmin()) return true

  if (isChatAdmin) {
    if (amount < -5) {
      Bot.sendMessage("⚠️ Chat admins can only punish up to -5 BBP.", {
        is_reply: true
      })
      return false
    }
    return true
  }

  if (amount < 0) {
    Bot.sendMessage("⚠️ You can only give positive BB Points.", {
      is_reply: true
    })
    return false
  }

  return true
}

// Run transfer logic
const amount = options.message ?? options.bb_options.message
const reason = options.reason ?? options.bb_options.reason ?? null
const reply_to = options.reply_to_message ?? options.bb_options.reply_to_message
if (typeof amount === "undefined" || isNaN(amount)) {
  Bot.sendMessage("❌ Invalid amount.", { is_reply: true })
  return
}

const anotherRes = getAnotherUserRes(reply_to.from.id)
const res = Libs.ResourcesLib.userRes("BBPoint")

if (!canDoTransfer(amount)) return

// Apply transfer based on role
let ok = false
if (isBotAdmin() || isChatAdmin) ok = anotherRes.add(amount)
else ok = res.transferTo(anotherRes, amount)

if (ok) {
  options.reply_to_message = reply_to
  successMessage(anotherRes, amount, reason)
  punishUser(anotherRes.value())
  unrestrictUser(anotherRes.value())
}


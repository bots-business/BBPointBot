/*CMD
  command: *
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

// Command: * (master command)

// Skip if message is incomplete or not a reply
if (!user || !message || !request.reply_to_message) return

// Parse message for amount and optional reason (e.g. "-3 spam" or "5 help")
function parseAmountAndReason(text) {
  const match = text.trim().match(/^(-?\d+)\s*(.*)$/)
  if (!match) return null
  return {
    amount: parseInt(match[1], 10),
    reason: match[2]?.trim() || null
  }
}

// Check if value is numeric
function isNumeric(value) {
  return /^-?\d+$/.test(value)
}

// Ignore if user replies to the bot itself
if (request.reply_to_message.from.username === bot.name) {
  Bot.sendMessage("I don't need your BB Points 😅")
  return
}

// Block transfers made by or to a channel
if (request.sender_chat?.type === "channel") {
  Bot.sendMessage("You can't transfer your BB Points as a channel!")
  return
}
if (request.reply_to_message.sender_chat?.type === "channel") {
  Bot.sendMessage("You can't transfer your BB Points to a channel!")
  return
}

// Parse amount and reason from user message
const parsed = parseAmountAndReason(message)
if (!parsed) return

// Run transfer command with parsed data
Bot.run({
  command: "transfer",
  options: {
    message: parsed.amount, // transfer amount
    reason: parsed.reason, // optional reason
    reply_to_message: request.reply_to_message // target user
  }
})


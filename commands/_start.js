/*CMD
  command: /start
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

// Command: /start

// Run only in private chat
if (request.chat.type !== "private") {
  return
}

// Handle transfer requests from start link
if (params && params.includes("req") && params.includes("-points-to-")) {
  // Example format: req12345-points-to-67890
  const amountPart = params.split("-")[1]
  const amount = parseInt(amountPart, 10)
  const res = Libs.ResourcesLib.userRes("BBPoint")

  // Validate amount
  if (!amount || isNaN(amount)) {
    Bot.sendMessage("❌ Invalid transfer request.")
    return
  }

  // Confirmation text for transfer
  const text =
    "⚠️ Do you really want to transfer:\n\n*" +
    amount +
    "* 💎 BB Point?" +
    "\n\nYou have: *" +
    res.value() +
    "* 💎 BB Point."

  // Inline keyboard uses /runTransfer for both actions (accept/cancel)
  const inlineKeyboard = [
    [
      {
        text: "✅ Yes, transfer " + amount + " 💎",
        callback_data: "/runTransfer accept " + params
      },
      { text: "🚫 Cancel", callback_data: "/runTransfer cancel " + params }
    ]
  ]

  // Send confirmation message with inline buttons
  Api.sendMessage({
    text: text,
    parse_mode: "Markdown",
    reply_markup: { inline_keyboard: inlineKeyboard }
  })

  return // stop here to avoid sending normal start message
}

// Handle "link" param (open bot link connection)
if (params && params === "link") {
  Bot.runCommand("/link")
  return
}

// Default start message for new users
const startMessage = `Hello!

💎 - it is *BB Point*.

*You can spend it:*
- for iterations
- as a reward for other users

*You can get 💎:*
- for good answers and help in BB chat
- for bounty tasks https://t.me/bbbounty

Check current /balance

See transaction history in: @bbpoints

*Advanced*
- you can [accept](https://help.bots.business/store/bbpointbot#accept-bb-points-in-your-bot) BB Points in your bot
- you can [transfer](https://help.bots.business/store/bbpointbot#transfer-bb-points-from-your-bot-to-users) BB Points in your bot

See [help article](https://help.bots.business/store/bbpointbot)
`

// Inline menu buttons for main options
const inlineKeyboard = [
  [
    { text: "💎 Balance", callback_data: "/balance" },
    { text: "🌀 Exchange", callback_data: "/exchange" }
  ]
]

// Send welcome message with inline menu
Api.sendMessage({
  text: startMessage,
  parse_mode: "Markdown",
  disable_web_page_preview: true,
  reply_markup: { inline_keyboard: inlineKeyboard }
})

/*
Changes made:
- Merged /onRequest logic directly into /start (handles transfer confirmations inline)
- Replaced Bot.sendInlineKeyboard with Api.sendMessage for consistency
- Added /runTransfer as single callback handler for accept/cancel
- Added comments for each section for clarity
*/


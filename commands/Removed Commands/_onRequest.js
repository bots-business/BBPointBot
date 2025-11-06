/*CMD
  command: /onRequest
  help: 
  need_reply: false
  auto_retry_time: 
  folder: Removed Commands

  <<ANSWER

  ANSWER

  <<KEYBOARD

  KEYBOARD
  aliases: 
  group: 
CMD*/

let amount = params.split('-')[1];

let res = Libs.ResourcesLib.userRes("BBPoint");

Bot.sendInlineKeyboard(
  [
    { title: "Yes, transfer " + amount + " 💎 BB Point", command: "/acceptRequest " + params },
    { title: "🚫 Cancel", command: "/cancelRequest" }
  ],

  "⚠ Do you really want to transfer: \n\n*" + amount + "* 💎 BB Point?" + 
  "\n\nYou have: " + res.value() + " 💎 BB Point."
)

//this is old code. ive updated buttons here and already used in /start Command no more seperate Command for this.

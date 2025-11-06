/*CMD
  command: /cancelRequest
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

Api.deleteMessage({ message_id: request.message.message_id })

// For this ive made the /runTransfer new Command please Check

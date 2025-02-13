export const betting_interval = 30000;
export const delay_interval = 5000;
export const maxPledgeAmount = 100000000;

let chatId = -47703571114;

export const getChatId = () => { return chatId };

export const updateChatId = (id: number) => { chatId = id }
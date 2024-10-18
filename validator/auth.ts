import {
  isEmpty,
  isValidEmail,
  isValidURL,
  isValidString,
  isValidNumber,
  isValidObject,
  isArray
} from './validator';

export const registerValidator = (data: any) => {
  const {
    username,
    email,
    phone_num,
    wallet_address
  } = data;

  if (isEmpty(wallet_address)) return { isValid: false, errorMsg: 'Wallet Address is required.' };
  if (!isValidString(wallet_address)) return { isValid: false, errorMsg: 'Wallet Address must be charactor.' };
  if (isEmpty(email)) return { isValid: false, errorMsg: 'Invalid is required.' };
  if (!isValidEmail(email)) return { isValid: false, errorMsg: 'Invalid email.' };
  if (isEmpty(username)) return { isValid: false, errorMsg: 'User name is required.' };
  if (!isValidString(username)) return { isValid: false, errorMsg: 'User name must be charactor.' };
  if (isEmpty(phone_num)) return { isValid: false, errorMsg: 'Phone number is required.' };
  if (!isValidNumber(phone_num)) return { isValid: false, errorMsg: 'Phone number must be Number.' };

  return { isValid: true };
} 

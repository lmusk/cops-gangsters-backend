const isEmpty = (data: any) => {
    if (data === null || data === undefined) return true; // Check for null or undefined
    if (Array.isArray(data)) return data.length === 0; // Check for empty array
    if (typeof data === 'object') return Object.keys(data).length === 0; // Check for empty object
    return data === ''; // Check for empty string
};

const isValidEmail = (email: any) => {
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailPattern.test(email);
};
const isValidString = (str: any) => typeof str === 'string' && str.trim().length > 0;
const isValidNumber = (num: any) => typeof num === 'number' && !isNaN(num);
const isValidURL = (url: any) => {
    const urlPattern = /^(https?:\/\/)?([\da-z.-]+)\.([a-z.]{2,6})([\/\w .-]*)*\/?$/;
    return urlPattern.test(url);
};
const isArray = (arr: any) => Array.isArray(arr);
const isValidObject = (obj: any) => {
    return typeof obj === 'object' && obj !== null && !Array.isArray(obj);
};


export { isEmpty, isValidEmail, isValidURL, isValidString, isValidNumber, isValidObject, isArray };
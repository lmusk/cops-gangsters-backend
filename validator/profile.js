const { isEmpty,
    isValidEmail,
    isValidURL,
    isValidString,
    isValidNumber,
    isValidObject,
    isArray
} = require('./validator');

exports.registerValidator = (data) => {
    const {
        firstName,
        lastName,
        email,
        password,
        gender,
        height,
        age,
    } = data;

    if (isEmpty(firstName)) return { isValid: false, msg: 'First name is required' };
    if (!isValidString(firstName)) return { isValid: false, msg: 'First name must be charactor' };
    if (isEmpty(lastName)) return { isValid: false, msg: 'Last name is required' };
    if (!isValidString(lastName)) return { isValid: false, msg: 'Last name must be charactor' };
    if (!isValidEmail(email)) return { isValid: false, msg: 'Invalid email' };
    if (isEmpty(password)) return { isValid: false, msg: 'Password is required' };
    if (isEmpty(gender)) return { isValid: false, msg: 'Gender is required' };
    if (isEmpty(height)) return { isValid: false, msg: 'Height is required' };
    if (isEmpty(age)) return { isValid: false, msg: 'Age is required' };

    return { isValid: true };
}
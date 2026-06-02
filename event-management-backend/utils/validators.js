// Validate email format
const validateEmail = (email) => {
  const re = /\S+@\S+\.\S+/;
  return re.test(email);
};

// Validate password strength (basic example)
const validatePassword = (password) => {
  return password.length >= 6;
};

module.exports = { validateEmail, validatePassword };

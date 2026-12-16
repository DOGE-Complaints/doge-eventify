// const apiClient = require('./apiClient');
//
// export const authenticateLocal = async (email, password) => {
//   try {
//     const res = await apiClient.post('/auth/local', {
//       params: {
//         email,
//         password,
//       },
//     });
//     return res.data;
//   } catch (error) {
//     return error.response && error.response.status === 404
//       ? 'Wrong email/password'
//       : 'Unknown error. Please try again';
//   }
// };

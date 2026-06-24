import dotenv from 'dotenv';

dotenv.config();

const required = ['USER_ID', 'EMAIL_ID', 'COLLEGE_ROLL_NUMBER'];

for (const key of required) {
  if (!process.env[key]) {
    console.warn(`Warning: ${key} is not set in environment variables.`);
  }
}

export const config = {
  port: Number(process.env.PORT) || 3001,
  userId: process.env.USER_ID || '',
  emailId: process.env.EMAIL_ID || '',
  collegeRollNumber: process.env.COLLEGE_ROLL_NUMBER || '',
  corsOrigin: process.env.CORS_ORIGIN || '*',
  jsonLimit: '64kb',
};

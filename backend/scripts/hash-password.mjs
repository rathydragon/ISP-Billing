// បង្កើត bcrypt hash សម្រាប់ admin ដំបូង៖ npm run hash -- MyPassword
// បន្ទាប់មកបិទភ្ជាប់ក្នុង sheet "Users": id | admin | <hash> | admin | <date>
import bcrypt from 'bcryptjs';
import crypto from 'node:crypto';

const password = process.argv[2];
if (!password) {
  console.error('Usage: npm run hash -- <password>');
  process.exit(1);
}
const hash = await bcrypt.hash(password, 10);
console.log(['id', 'username', 'passwordHash', 'role', 'createdAt'].join('\t'));
console.log([crypto.randomUUID(), 'admin', hash, 'admin', new Date().toISOString()].join('\t'));

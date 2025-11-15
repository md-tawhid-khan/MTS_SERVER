import dotenv from 'dotenv'
import path from 'path'
dotenv.config({ path: path.join(process.cwd(), '.env') });

export default {
    db_user : process.env.DB_USER ,
    db_password : process.env.DB_PASSWORD,
    node_mail_user:process.env.NODE_MAIL_USER,
    node_mail_password:process.env.NODE_MAIL_PASSWORD
}
export type MysqlUsers = {
	user_id: string;
	name: string;
	email: string;
	email_verified_at: number | null;
	password_hash: string;
};
